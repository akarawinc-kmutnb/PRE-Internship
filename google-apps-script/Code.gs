const TABLES = {
  requests: { name: 'Requests', headers: ['id', 'record_json', 'updated_at'] },
  companies: { name: 'Companies', headers: ['id', 'record_json', 'updated_at'] },
  config: { name: 'Config', headers: ['key', 'value_json', 'updated_at'] },
};
const MAX_CELL_JSON_LENGTH = 45000;

function doPost(event) {
  try {
    const input = JSON.parse(event.postData.contents || '{}');
    const email = authorize_(input.token);
    return jsonOutput_({ ok: true, data: dispatch_(input, email) });
  } catch (error) {
    return jsonOutput_({ ok: false, error: error.message || 'Request failed' });
  }
}

function dispatch_(input, email) {
  switch (input.action) {
    case 'snapshot':
      return {
        requests: readRecords_('requests'),
        companies: readRecords_('companies'),
        config: readConfig_(),
      };
    case 'save':
      if (!['requests', 'companies'].includes(input.collection)) throw new Error('Unknown collection');
      saveRecord_(input.collection, input.id, input.data);
      return { saved: true, by: email };
    case 'delete':
      if (input.collection !== 'requests') throw new Error('Only requests can be deleted');
      deleteRecord_(input.collection, input.id);
      return { deleted: true, by: email };
    case 'saveConfig':
      saveConfig_(input.data);
      return { saved: true, by: email };
    default:
      throw new Error('Unknown action');
  }
}

function authorize_(token) {
  if (!token || typeof token !== 'string') throw new Error('Please sign in with Google again');
  const properties = PropertiesService.getScriptProperties();
  const clientId = properties.getProperty('GOOGLE_CLIENT_ID');
  const allowed = (properties.getProperty('ALLOWED_EMAILS') || '')
    .split(',')
    .map((address) => address.trim().toLowerCase())
    .filter(Boolean);
  if (!clientId || !allowed.length) throw new Error('Server access is not configured');

  const response = UrlFetchApp.fetch(
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token),
    { muteHttpExceptions: true },
  );
  if (response.getResponseCode() !== 200) throw new Error('Google sign-in expired or is invalid');
  const identity = JSON.parse(response.getContentText());
  const email = String(identity.email || '').trim().toLowerCase();
  const verified = identity.email_verified === true || identity.email_verified === 'true';
  if (identity.aud !== clientId || !verified || !email || Number(identity.exp) * 1000 <= Date.now()) {
    throw new Error('Google identity could not be verified');
  }
  if (!allowed.includes(email)) throw new Error('This Google account is not authorized');
  return email;
}

function spreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Set the SPREADSHEET_ID script property');
  return SpreadsheetApp.openById(id);
}

function sheet_(collection) {
  const table = TABLES[collection];
  if (!table) throw new Error('Unknown collection');
  const spreadsheet = spreadsheet_();
  let sheet = spreadsheet.getSheetByName(table.name);
  if (!sheet) sheet = spreadsheet.insertSheet(table.name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(table.headers);
  } else {
    const headers = sheet.getRange(1, 1, 1, table.headers.length).getDisplayValues()[0];
    if (headers.join('|') !== table.headers.join('|')) {
      throw new Error('Unexpected columns in the ' + table.name + ' sheet');
    }
  }
  return sheet;
}

function readRecords_(collection) {
  const sheet = sheet_(collection);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, 2).getValues()
    .filter((row) => row[0] !== '')
    .map((row) => {
      const record = JSON.parse(String(row[1]));
      if (!record || record.id !== String(row[0])) throw new Error('Invalid record in ' + sheet.getName());
      return record;
    });
}

function saveRecord_(collection, id, data) {
  const key = checkedId_(id);
  if (!data || typeof data !== 'object' || Array.isArray(data) || String(data.id) !== key) {
    throw new Error('Record ID does not match');
  }
  const row = [key, checkedJson_(data), new Date().toISOString()];
  withLock_(() => upsertRow_(sheet_(collection), key, row));
}

function saveConfig_(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid config');
  const row = ['main', checkedJson_(data), new Date().toISOString()];
  withLock_(() => upsertRow_(sheet_('config'), 'main', row));
}

function readConfig_() {
  const sheet = sheet_('config');
  if (sheet.getLastRow() < 2) return null;
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  const row = rows.find((item) => String(item[0]) === 'main');
  return row ? JSON.parse(String(row[1])) : null;
}

function deleteRecord_(collection, id) {
  const key = checkedId_(id);
  withLock_(() => {
    const sheet = sheet_(collection);
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return;
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    for (let index = ids.length - 1; index >= 0; index -= 1) {
      if (ids[index][0] === key) sheet.deleteRow(index + 2);
    }
  });
}

function upsertRow_(sheet, id, row) {
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    for (let index = 0; index < ids.length; index += 1) {
      if (ids[index][0] === id) {
        sheet.getRange(index + 2, 1, 1, row.length).setValues([row]);
        return;
      }
    }
  }
  sheet.appendRow(row);
}

function checkedId_(id) {
  if (typeof id !== 'string' || !id.trim() || id.length > 256) throw new Error('Invalid record ID');
  return id.trim();
}

function checkedJson_(value) {
  const serialized = JSON.stringify(value);
  if (serialized.length > MAX_CELL_JSON_LENGTH) {
    throw new Error('Record is too large for one Google Sheets cell (45,000 characters maximum)');
  }
  return serialized;
}

function withLock_(callback) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    callback();
  } finally {
    lock.releaseLock();
  }
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
