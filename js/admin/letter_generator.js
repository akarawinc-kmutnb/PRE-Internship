/**
 * ADMIN_LETTER_GENERATOR: ฟังก์ชันออกหนังสือขอความอนุเคราะห์ (ขั้น 2-3) และหนังสือส่งตัว (ขั้น 4)
 */
const ADMIN_LETTER_GENERATOR = (() => {
    function openModal(reqId, type) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        const isRequest = type === 'REQUEST';
        const title = isRequest ? 'ออกหนังสือขอความอนุเคราะห์ฝึกงาน (ขั้นที่ 2-3)' : 'ออกหนังสือส่งตัวเข้าฝึกงาน (ขั้นที่ 4)';
        const defaultDocNo = isRequest ? `ศธ 0521.1/${Math.floor(100 + Math.random() * 900)}` : `ศธ 0521.1/${Math.floor(200 + Math.random() * 900)}`;
        const todayStr = new Date().toISOString().split('T')[0];

        const html = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div class="lg:col-span-5 space-y-4">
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
                        <input id="doc-no-input" type="text" value="${defaultDocNo}" oninput="document.getElementById('doc-preview-no').innerText = this.value" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">วันที่ออกหนังสือ</label>
                        <input id="doc-date-input" type="date" value="${todayStr}" onchange="document.getElementById('doc-preview-date').innerText = UI_MODULE.formatThaiDate(this.value)" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                    </div>
                    <div class="pt-2 space-y-2">
                        <button onclick="ADMIN_LETTER_GENERATOR.confirmIssue('${req.id}', '${type}')" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium text-sm">
                            ยืนยันออกหนังสือและส่งให้นักศึกษา
                        </button>
                        <button onclick="window.print()" class="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 py-2 rounded-lg font-medium text-xs">
                            พิมพ์ตัวอย่างเอกสาร / Save PDF
                        </button>
                    </div>
                </div>

                <div class="lg:col-span-7">
                    ${DOC_MODULE.renderOfficialTemplate(req, type, defaultDocNo, todayStr)}
                </div>
            </div>
        `;
        UI_MODULE.openModal(title, html);
    }

    function confirmIssue(reqId, type) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        const docNo = document.getElementById('doc-no-input').value;
        const docDate = document.getElementById('doc-date-input').value;

        if (type === 'REQUEST') {
            req.requestDocNo = docNo;
            req.requestDocDate = docDate;
            req.step = 2;
            UI_MODULE.showToast(`ออกหนังสือขอความอนุเคราะห์ (${docNo}) เรียบร้อยแล้ว`);
        } else {
            req.dispatchDocNo = docNo;
            req.dispatchDocDate = docDate;
            req.step = 5;
            UI_MODULE.showToast(`ออกหนังสือส่งตัว (${docNo}) เรียบร้อยแล้ว`);
        }
        STATE_MODULE.saveState();
        UI_MODULE.closeModal();
        ROUTER_MODULE.refresh();
    }

    function viewDetailModal(reqId) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        UI_MODULE.openModal(`รายละเอียดคำร้องและเอกสาร: ${req.studentName}`, `
            <div class="space-y-4 text-sm">
                <div class="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-lg border">
                    <p><strong>รหัสนักศึกษา:</strong> ${req.studentId}</p>
                    <p><strong>ตำแหน่ง:</strong> ${req.position}</p>
                    <p><strong>บริษัท:</strong> ${req.companyName}</p>
                    <p><strong>อาจารย์นิเทศก์:</strong> ${req.advisor || '-'}</p>
                </div>
                <div class="space-y-2">
                    <div class="font-bold text-slate-700">เอกสารราชการในระบบ</div>
                    <div class="flex flex-wrap gap-2">
                        ${req.requestDocNo ? `<button onclick="DOC_MODULE.openDocumentViewer('${req.id}', 'REQUEST')" class="bg-blue-600 text-white px-3 py-2 rounded-lg text-xs">ดูหนังสือขอความอนุเคราะห์ (${req.requestDocNo})</button>` : '<span class="text-xs text-slate-400">ยังไม่ออกหนังสือขอความอนุเคราะห์</span>'}
                        ${req.dispatchDocNo ? `<button onclick="DOC_MODULE.openDocumentViewer('${req.id}', 'DISPATCH')" class="bg-purple-600 text-white px-3 py-2 rounded-lg text-xs">ดูหนังสือส่งตัว (${req.dispatchDocNo})</button>` : ''}
                        ${req.visitDocNo ? `<button onclick="DOC_MODULE.openDocumentViewer('${req.id}', 'VISIT')" class="bg-teal-600 text-white px-3 py-2 rounded-lg text-xs">ดูหนังสือขอเข้านิเทศ (${req.visitDocNo})</button>` : ''}
                    </div>
                </div>
            </div>
        `);
    }

    return { openModal, confirmIssue, viewDetailModal };
})();
