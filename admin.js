/**
 * ADMIN_MODULE: หน้าย่อยและฟังก์ชันสำหรับเจ้าหน้าที่ภาควิชา (ขั้นตอนที่ 1-5 และ 9)
 */
const ADMIN_MODULE = (() => {
    let currentFilterStep = 'ALL';

    // หน้าย่อย 1: ภาพรวม Dashboard & Pipeline
    function renderOverview() {
        const { requests } = STATE_MODULE.getState();
        const countStep1 = requests.filter(r => r.step === 1).length;
        const countStep2 = requests.filter(r => r.step === 2).length;
        const countStep4 = requests.filter(r => r.step === 4).length;
        const countActive = requests.filter(r => r.step >= 5 && r.step <= 8).length;
        const countStep9 = requests.filter(r => r.step === 9).length;

        const filtered = currentFilterStep === 'ALL'
            ? requests
            : requests.filter(r => {
                if (currentFilterStep === 'ACTIVE') return r.step >= 5 && r.step <= 8;
                return r.step === Number(currentFilterStep);
            });

        return `
            <div class="space-y-6">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    ${renderKpiCard('1. รอตรวจคำร้อง', countStep1, 'ALL' === currentFilterStep ? false : currentFilterStep == 1, '1', 'border-amber-400')}
                    ${renderKpiCard('2-3. รอใบตอบรับ', countStep2, currentFilterStep == 2, '2', 'border-blue-400')}
                    ${renderKpiCard('4. รอออกใบส่งตัว', countStep4, currentFilterStep == 4, '4', 'border-purple-400')}
                    ${renderKpiCard('5-8. กำลังฝึกงาน', countActive, currentFilterStep === 'ACTIVE', 'ACTIVE', 'border-cyan-400')}
                    ${renderKpiCard('9. รอสรุปเกรด', countStep9, currentFilterStep == 9, '9', 'border-emerald-400')}
                </div>

                <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div class="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
                        <h3 class="font-bold text-slate-800">รายการคำร้องฝึกงานทั้งหมด (${filtered.length} รายการ)</h3>
                        ${currentFilterStep !== 'ALL' ? `<button onclick="ADMIN_MODULE.setFilter('ALL')" class="text-xs text-indigo-600 hover:underline">แสดงทั้งหมด</button>` : ''}
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                                    <th class="p-3.5">รหัส นศ.</th>
                                    <th class="p-3.5">ชื่อ-สกุล</th>
                                    <th class="p-3.5">สถานประกอบการ</th>
                                    <th class="p-3.5">อาจารย์นิเทศก์</th>
                                    <th class="p-3.5">สถานะปัจจุบัน</th>
                                    <th class="p-3.5 text-right">การดำเนินการ</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-sm">
                                ${filtered.map(req => {
                                    const badge = STATE_MODULE.STEP_LABELS[req.step] || { text: '-', color: 'bg-slate-100' };
                                    return `
                                        <tr class="hover:bg-slate-50">
                                            <td class="p-3.5 font-medium text-slate-700">${req.studentId}</td>
                                            <td class="p-3.5">${req.studentName}</td>
                                            <td class="p-3.5 text-slate-600">${req.companyName}</td>
                                            <td class="p-3.5 text-slate-600">${req.advisor || '<span class="text-slate-400">ยังไม่ระบุ</span>'}</td>
                                            <td class="p-3.5"><span class="px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}">${badge.text}</span></td>
                                            <td class="p-3.5 text-right">${getDynamicActionBtn(req)}</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }

    function renderKpiCard(title, count, isActive, filterVal, borderClass) {
        return `
            <div onclick="ADMIN_MODULE.setFilter('${filterVal}')" class="cursor-pointer bg-white p-4 rounded-xl border-l-4 ${borderClass} shadow-sm hover:shadow transition ${isActive ? 'ring-2 ring-indigo-500 bg-indigo-50/30' : ''}">
                <div class="text-xs text-slate-500 font-medium">${title}</div>
                <div class="text-2xl font-bold text-slate-800 mt-1">${count} <span class="text-xs font-normal text-slate-400">คน</span></div>
            </div>
        `;
    }

    function setFilter(val) {
        currentFilterStep = val;
        ROUTER_MODULE.refresh();
    }

    function getDynamicActionBtn(req) {
        if (req.step === 1) {
            return `<button onclick="ADMIN_MODULE.openLetterModal('${req.id}', 'REQUEST')" class="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium">ตรวจ & ออกหนังสือขอความอนุเคราะห์</button>`;
        }
        if (req.step === 4) {
            return `<button onclick="ADMIN_MODULE.openLetterModal('${req.id}', 'DISPATCH')" class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">ตรวจใบตอบรับ & ออกใบส่งตัว</button>`;
        }
        if (req.step === 9 && !req.grade) {
            return `<button onclick="ROUTER_MODULE.navigate('admin-grades')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">ยืนยันผลการฝึกงาน</button>`;
        }
        return `<button onclick="ADMIN_MODULE.viewDetailModal('${req.id}')" class="text-slate-600 hover:text-indigo-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs">ดูรายละเอียด</button>`;
    }

    // หน้าต่าง Split-Screen สร้างเอกสารราชการ
    function openLetterModal(reqId, type) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        const isRequest = type === 'REQUEST';
        const title = isRequest ? 'ออกหนังสือขอความอนุเคราะห์ฝึกงาน (ขั้นที่ 2-3)' : 'ออกหนังสือส่งตัวเข้าฝึกงาน (ขั้นที่ 4)';
        const defaultDocNo = isRequest ? `ศธ 0521.1/${Math.floor(100 + Math.random() * 900)}` : `ศธ 0521.1/${Math.floor(200 + Math.random() * 900)}`;

        const html = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-4">
                    <div class="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm space-y-2">
                        <div class="font-bold text-slate-700">ข้อมูลคำร้องนักศึกษา</div>
                        <p><span class="text-slate-500">นักศึกษา:</span> ${req.studentName} (${req.studentId})</p>
                        <p><span class="text-slate-500">บริษัท:</span> ${req.companyName}</p>
                        <p><span class="text-slate-500">เรียน:</span> ${req.contactPerson}</p>
                        <p><span class="text-slate-500">ตำแหน่ง:</span> ${req.position}</p>
                        <p><span class="text-slate-500">ระยะเวลา:</span> ${UI_MODULE.formatThaiDate(req.startDate)} - ${UI_MODULE.formatThaiDate(req.endDate)}</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">เลขที่หนังสือราชการ</label>
                        <input id="doc-no-input" type="text" value="${defaultDocNo}" oninput="document.getElementById('preview-doc-no').innerText = this.value" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                    </div>
                    <button onclick="ADMIN_MODULE.confirmIssueLetter('${req.id}', '${type}')" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium text-sm">
                        ยืนยันออกหนังสือและส่งให้นักศึกษา
                    </button>
                </div>

                <div class="border border-slate-300 rounded-lg p-6 bg-white shadow-inner text-xs leading-relaxed text-slate-800">
                    <div class="text-center font-bold text-sm mb-4">บันทึกข้อความ / หนังสือราชการ (ตัวอย่าง PDF)</div>
                    <p>ที่ <span id="preview-doc-no" class="font-semibold">${defaultDocNo}</span></p>
                    <p class="mt-2">เรื่อง ${isRequest ? 'ขอความอนุเคราะห์รับนักศึกษาเข้าฝึกงาน' : 'ขอส่งตัวนักศึกษาเข้าฝึกงาน'}</p>
                    <p class="mt-2">เรียน ${req.contactPerson} (${req.companyName})</p>
                    <p class="mt-3 indent-6">
                        ด้วยภาควิชาฯ มีความประสงค์ขอ${isRequest ? 'ความอนุเคราะห์รับ' : 'ส่งตัว'} <strong>${req.studentName}</strong> รหัสประจำตัว ${req.studentId} เข้าฝึกประสบการณ์วิชาชีพในตำแหน่ง ${req.position} ตั้งแต่วันที่ ${UI_MODULE.formatThaiDate(req.startDate)} ถึง ${UI_MODULE.formatThaiDate(req.endDate)}
                    </p>
                    <div class="mt-8 text-right">
                        <p>ขอแสดงความนับถือ</p>
                        <p class="mt-6 font-semibold">(หัวหน้าภาควิชา)</p>
                    </div>
                </div>
            </div>
        `;
        UI_MODULE.openModal(title, html);
    }

    function confirmIssueLetter(reqId, type) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        const docNo = document.getElementById('doc-no-input').value;

        if (type === 'REQUEST') {
            req.requestDocNo = docNo;
            req.step = 2; // ออกหนังสือขอความอนุเคราะห์แล้ว
            UI_MODULE.showToast(`ออกหนังสือขอความอนุเคราะห์ (${docNo}) เรียบร้อยแล้ว`);
        } else {
            req.dispatchDocNo = docNo;
            req.step = 5; // ออกหนังสือส่งตัวแล้ว -> พร้อมเข้าฝึกงาน
            UI_MODULE.showToast(`ออกหนังสือส่งตัว (${docNo}) เรียบร้อยแล้ว`);
        }
        STATE_MODULE.saveState();
        UI_MODULE.closeModal();
        ROUTER_MODULE.refresh();
    }

    function viewDetailModal(reqId) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        UI_MODULE.openModal(`รายละเอียดคำร้อง: ${req.studentName}`, `
            <div class="space-y-2 text-sm">
                <p><strong>รหัสนักศึกษา:</strong> ${req.studentId}</p>
                <p><strong>บริษัท:</strong> ${req.companyName} (${req.position})</p>
                <p><strong>เลขหนังสือขอความอนุเคราะห์:</strong> ${req.requestDocNo || '-'}</p>
                <p><strong>เลขหนังสือส่งตัว:</strong> ${req.dispatchDocNo || '-'}</p>
                <p><strong>อาจารย์นิเทศก์:</strong> ${req.advisor || '-'}</p>
                <p><strong>วันนัดนิเทศ:</strong> ${req.visitDate ? UI_MODULE.formatThaiDate(req.visitDate) : '-'}</p>
                <p><strong>เลขหนังสือขอเข้านิเทศ:</strong> ${req.visitDocNo || '-'}</p>
            </div>
        `);
    }

    // หน้าย่อย 2: จัดการฐานข้อมูลบริษัท
    function renderCompanies() {
        const { companies } = STATE_MODULE.getState();
        return `
            <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-bold text-slate-800">ฐานข้อมูลสถานประกอบการ (${companies.length} แห่ง)</h3>
                    <button onclick="ADMIN_MODULE.openAddCompanyModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium">+ เพิ่มบริษัทใหม่</button>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${companies.map(c => `
                        <div class="border border-slate-200 rounded-lg p-4">
                            <div class="font-bold text-slate-800">${c.name}</div>
                            <div class="text-xs text-slate-500 mt-1">${c.address} (${c.province})</div>
                            <div class="mt-3 text-xs">
                                อาจารย์ดูแล: <span class="font-semibold text-indigo-600">${c.advisor || 'ยังไม่มีอาจารย์เลือก'}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function openAddCompanyModal() {
        UI_MODULE.openModal('เพิ่มสถานประกอบการใหม่', `
            <div class="space-y-3 text-sm">
                <div>
                    <label class="block font-medium mb-1">ชื่อบริษัท</label>
                    <input id="new-comp-name" type="text" class="w-full border rounded-lg px-3 py-2" placeholder="เช่น บจก. เทคโซลูชั่น">
                </div>
                <div>
                    <label class="block font-medium mb-1">จังหวัด</label>
                    <input id="new-comp-prov" type="text" class="w-full border rounded-lg px-3 py-2" placeholder="เช่น กรุงเทพมหานคร">
                </div>
                <div>
                    <label class="block font-medium mb-1">ที่อยู่</label>
                    <input id="new-comp-addr" type="text" class="w-full border rounded-lg px-3 py-2">
                </div>
                <button onclick="ADMIN_MODULE.saveNewCompany()" class="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium">บันทึกข้อมูลบริษัท</button>
            </div>
        `);
    }

    function saveNewCompany() {
        const name = document.getElementById('new-comp-name').value.trim();
        const province = document.getElementById('new-comp-prov').value.trim();
        const address = document.getElementById('new-comp-addr').value.trim();
        if (!name) return;
        const state = STATE_MODULE.getState();
        state.companies.push({ id: 'C' + Date.now(), name, province, address, advisor: null });
        STATE_MODULE.saveState();
        UI_MODULE.closeModal();
        UI_MODULE.showToast('เพิ่มบริษัทใหม่เรียบร้อยแล้ว');
        ROUTER_MODULE.refresh();
    }

    // หน้าย่อย 3: สรุปผลประเมินและส่งเกรด (ขั้นที่ 9)
    function renderGrades() {
        const { requests } = STATE_MODULE.getState();
        return `
            <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div class="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 class="font-bold text-slate-800">สรุปคะแนนประเมินและตัดเกรด (ขั้นที่ 9)</h3>
                    <button onclick="ADMIN_MODULE.exportGradesCsv()" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-medium">Export CSV ส่งทะเบียน</button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-slate-50 text-slate-600 text-xs uppercase border-b">
                            <tr>
                                <th class="p-3.5">รหัส นศ.</th>
                                <th class="p-3.5">ชื่อ-สกุล</th>
                                <th class="p-3.5">คะแนนนิเทศ (50)</th>
                                <th class="p-3.5">คะแนนบริษัท (50)</th>
                                <th class="p-3.5">รวม (100)</th>
                                <th class="p-3.5">ผลการประเมิน</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${requests.map(r => {
                                const total = (r.advisorScore || 0) + (r.companyScore || 0);
                                const canGrade = r.step === 9;
                                return `
                                    <tr>
                                        <td class="p-3.5">${r.studentId}</td>
                                        <td class="p-3.5 font-medium">${r.studentName}</td>
                                        <td class="p-3.5">${r.advisorScore ?? '-'}</td>
                                        <td class="p-3.5">${r.companyScore ?? '-'}</td>
                                        <td class="p-3.5 font-bold">${canGrade ? total : '-'}</td>
                                        <td class="p-3.5">
                                            ${r.grade
                                                ? `<span class="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold">ผ่าน (${r.grade})</span>`
                                                : (canGrade
                                                    ? `<button onclick="ADMIN_MODULE.approveGrade('${r.id}')" class="bg-indigo-600 text-white px-3 py-1 rounded text-xs">ยืนยันเกรด S</button>`
                                                    : `<span class="text-slate-400 text-xs">รอเอกสารครบ</span>`)
                                            }
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function approveGrade(reqId) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        req.grade = 'S';
        STATE_MODULE.saveState();
        UI_MODULE.showToast(`ยืนยันผลการฝึกงาน (S) ของ ${req.studentName} เรียบร้อยแล้ว`);
        ROUTER_MODULE.refresh();
    }

    function exportGradesCsv() {
        const { requests } = STATE_MODULE.getState();
        let csv = '\uFEFFรหัสนักศึกษา,ชื่อ-สกุล,บริษัท,คะแนนนิเทศ,คะแนนบริษัท,เกรด\n';
        requests.forEach(r => {
            csv += `${r.studentId},${r.studentName},${r.companyName},${r.advisorScore || 0},${r.companyScore || 0},${r.grade || 'รอผล'}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'internship_grades.csv';
        link.click();
    }

    return {
        renderOverview,
        setFilter,
        openLetterModal,
        confirmIssueLetter,
        viewDetailModal,
        renderCompanies,
        openAddCompanyModal,
        saveNewCompany,
        renderGrades,
        approveGrade,
        exportGradesCsv
    };
})();
