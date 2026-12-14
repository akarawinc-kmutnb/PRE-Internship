/**
 * ADVISOR_SCHEDULE: ฟังก์ชันนัดวันนิเทศและออกหนังสือขอเข้านิเทศ (ขั้นที่ 7)
 */
const ADVISOR_SCHEDULE = (() => {
    function openModal(reqId) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        const docNo = `ศธ 0521.1/${Math.floor(300 + Math.random() * 600)}`;
        const todayStr = new Date().toISOString().split('T')[0];
        const defaultVisitDate = '2026-08-20';

        UI_MODULE.openModal(`นัดวันนิเทศ & ออกหนังสือขอเข้านิเทศ (ขั้นที่ 7)`, `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div class="lg:col-span-5 space-y-4 text-sm">
                    <div class="bg-slate-50 p-3.5 rounded-lg border">
                        <p><strong>นักศึกษา:</strong> ${req.studentName}</p>
                        <p><strong>บริษัท:</strong> ${req.companyName}</p>
                    </div>
                    <div>
                        <label class="block font-medium mb-1">วันที่เข้านิเทศ</label>
                        <input id="visit-date-input" type="date" value="${defaultVisitDate}" onchange="ADVISOR_SCHEDULE.updatePreview('${req.id}')" class="w-full border rounded-lg px-3 py-2">
                    </div>
                    <div>
                        <label class="block font-medium mb-1">รูปแบบการนิเทศ</label>
                        <select id="visit-type-input" onchange="ADVISOR_SCHEDULE.updatePreview('${req.id}')" class="w-full border rounded-lg px-3 py-2">
                            <option value="ONSITE">ลงพื้นที่ (Onsite)</option>
                            <option value="ONLINE">ออนไลน์ (Online)</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-medium mb-1">เลขที่หนังสือขอเข้านิเทศ</label>
                        <input id="visit-doc-input" type="text" value="${docNo}" oninput="ADVISOR_SCHEDULE.updatePreview('${req.id}')" class="w-full border rounded-lg px-3 py-2">
                    </div>
                    <button onclick="ADVISOR_SCHEDULE.confirm('${req.id}')" class="w-full bg-teal-600 hover:bg-teal-700 text-white py-2.5 rounded-lg font-medium">
                        บันทึกวันนัดหมายและออกหนังสือขอเข้านิเทศ
                    </button>
                </div>

                <div id="visit-doc-preview-container" class="lg:col-span-7">
                    ${DOC_MODULE.renderOfficialTemplate(req, 'VISIT', docNo, todayStr, defaultVisitDate, 'ONSITE')}
                </div>
            </div>
        `);
    }

    function updatePreview(reqId) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        const docNo = document.getElementById('visit-doc-input').value;
        const vDate = document.getElementById('visit-date-input').value;
        const vType = document.getElementById('visit-type-input').value;
        const todayStr = new Date().toISOString().split('T')[0];

        document.getElementById('visit-doc-preview-container').innerHTML =
            DOC_MODULE.renderOfficialTemplate(req, 'VISIT', docNo, todayStr, vDate, vType);
    }

    function confirm(reqId) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        req.visitDate = document.getElementById('visit-date-input').value;
        req.visitType = document.getElementById('visit-type-input').value;
        req.visitDocNo = document.getElementById('visit-doc-input').value;
        req.visitDocDate = new Date().toISOString().split('T')[0];
        req.step = 7;

        STATE_MODULE.saveState();
        UI_MODULE.closeModal();
        UI_MODULE.showToast('บันทึกนัดหมายและสร้างหนังสือขอเข้านิเทศแล้ว');
        ROUTER_MODULE.refresh();
    }

    return { openModal, updatePreview, confirm };
})();
