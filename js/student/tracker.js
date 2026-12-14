/**
 * STUDENT_TRACKER: หน้าติดตามสถานะ 9 ขั้นตอน ดาวน์โหลดเอกสาร และอัปโหลดใบตอบรับ/ใบประเมิน
 */
const STUDENT_TRACKER = (() => {
    function render() {
        const state = STATE_MODULE.getState();
        const myReq = state.requests.find(r => r.studentId === state.currentUser.studentId) || state.requests[0];

        if (!myReq) {
            return `<div class="bg-white p-6 rounded-xl text-center">ยังไม่มีข้อมูลคำร้อง <button onclick="ROUTER_MODULE.navigate('student-apply')" class="text-indigo-600 underline">ยื่นคำร้องใหม่</button></div>`;
        }

        const steps = [
            { num: 1, label: 'ยื่นคำร้องขอฝึกงาน' },
            { num: 2, label: 'ภาควิชาออกหนังสือขอความอนุเคราะห์' },
            { num: 4, label: 'ส่งใบตอบรับ & รับหนังสือส่งตัว' },
            { num: 5, label: 'ยื่นหนังสือส่งตัว & เริ่มฝึกงาน' },
            { num: 6, label: 'อาจารย์เลือกเป็นที่ปรึกษา' },
            { num: 7, label: 'นัดหมายและออกหนังสือขอนิเทศ' },
            { num: 8, label: 'อาจารย์เข้านิเทศและประเมิน' },
            { num: 9, label: 'ส่งใบประเมินจากบริษัท & สรุปผล' }
        ];

        return `
            <div class="space-y-6">
                <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div class="flex flex-wrap justify-between items-start gap-4 border-b border-slate-100 pb-4">
                        <div>
                            <span class="text-xs font-semibold text-indigo-600 uppercase">สถานะคำร้องของฉัน (${myReq.studentName})</span>
                            <h3 class="text-xl font-bold text-slate-800 mt-1">${myReq.companyName}</h3>
                            <p class="text-sm text-slate-500">ตำแหน่ง: ${myReq.position} | อาจารย์ที่ปรึกษา: ${myReq.advisor || 'รอจัดสรร'}</p>
                        </div>
                        <div class="flex flex-wrap gap-2">
                            ${myReq.step === 2 ? `<button onclick="STUDENT_TRACKER.uploadAcceptance('${myReq.id}')" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-xs font-medium">อัปโหลดใบตอบรับจากบริษัท (ขั้นที่ 4)</button>` : ''}
                            ${myReq.step === 8 ? `<button onclick="STUDENT_TRACKER.uploadCompanyEval('${myReq.id}')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-medium">ส่งใบประเมินจากบริษัท (ขั้นที่ 9)</button>` : ''}
                        </div>
                    </div>

                    <div class="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div class="text-xs font-bold text-slate-700 mb-2">เอกสารราชการของฉัน (กดเพื่อเปิดดูตัวอย่าง / พิมพ์ PDF)</div>
                        <div class="flex flex-wrap gap-2">
                            ${myReq.requestDocNo
                                ? `<button onclick="DOC_MODULE.openDocumentViewer('${myReq.id}', 'REQUEST')" class="bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 px-3 py-2 rounded-lg text-xs font-medium shadow-sm">1. หนังสือขอความอนุเคราะห์ (${myReq.requestDocNo})</button>`
                                : `<span class="text-xs text-slate-400 py-1.5">รอภาควิชาออกหนังสือขอความอนุเคราะห์...</span>`
                            }
                            ${myReq.dispatchDocNo
                                ? `<button onclick="DOC_MODULE.openDocumentViewer('${myReq.id}', 'DISPATCH')" class="bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 px-3 py-2 rounded-lg text-xs font-medium shadow-sm">2. หนังสือส่งตัวเข้าฝึกงาน (${myReq.dispatchDocNo})</button>`
                                : ''
                            }
                            ${myReq.visitDocNo
                                ? `<button onclick="DOC_MODULE.openDocumentViewer('${myReq.id}', 'VISIT')" class="bg-white hover:bg-teal-50 text-teal-700 border border-teal-200 px-3 py-2 rounded-lg text-xs font-medium shadow-sm">3. หนังสือขอเข้านิเทศ (${myReq.visitDocNo})</button>`
                                : ''
                            }
                        </div>
                    </div>

                    <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        ${steps.map(s => {
                            const done = myReq.step >= s.num;
                            return `
                                <div class="p-3.5 rounded-lg border ${done ? 'bg-indigo-50/50 border-indigo-200' : 'bg-slate-50 border-slate-200 opacity-60'}">
                                    <div class="flex items-center gap-2">
                                        <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${done ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'}">${done ? '✓' : s.num}</span>
                                        <span class="text-xs font-semibold text-slate-800">${s.label}</span>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    function uploadAcceptance(reqId) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        req.step = 4;
        STATE_MODULE.saveState();
        UI_MODULE.showToast('อัปโหลดใบตอบรับแล้ว! รอเจ้าหน้าที่ออกหนังสือส่งตัว');
        ROUTER_MODULE.refresh();
    }

    function uploadCompanyEval(reqId) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        req.companyScore = 47;
        req.step = 9;
        STATE_MODULE.saveState();
        UI_MODULE.showToast('ส่งใบประเมินจากบริษัทเรียบร้อยแล้ว!');
        ROUTER_MODULE.refresh();
    }

    return { render, uploadAcceptance, uploadCompanyEval };
})();
