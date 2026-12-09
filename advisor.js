/**
 * ADVISOR_MODULE: หน้าย่อยและฟังก์ชันสำหรับอาจารย์นิเทศก์ (ขั้นตอนที่ 6-8)
 */
const ADVISOR_MODULE = (() => {
    // หน้าย่อย 1: บริษัทในความดูแล & นัดนิเทศ & ประเมิน (ขั้นที่ 7-8)
    function renderMyCompanies() {
        const state = STATE_MODULE.getState();
        const advisorName = state.currentUser.advisorName;
        const myCompanies = state.companies.filter(c => c.advisor === advisorName);

        if (myCompanies.length === 0) {
            return `
                <div class="bg-white rounded-xl p-8 text-center border border-slate-200">
                    <p class="text-slate-600 mb-4">คุณยังไม่ได้เลือกบริษัทเป็นที่ปรึกษา</p>
                    <button onclick="ROUTER_MODULE.navigate('advisor-select')" class="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium">ไปหน้าเลือกบริษัทเป็นที่ปรึกษา</button>
                </div>
            `;
        }

        return `
            <div class="space-y-4">
                ${myCompanies.map(comp => {
                    const students = state.requests.filter(r => r.companyId === comp.id);
                    return `
                        <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                            <div class="flex flex-wrap justify-between items-start gap-2 border-b border-slate-100 pb-3">
                                <div>
                                    <h3 class="font-bold text-lg text-slate-800">${comp.name}</h3>
                                    <p class="text-xs text-slate-500">${comp.address}</p>
                                </div>
                                <span class="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">นักศึกษา ${students.length} คน</span>
                            </div>

                            <div class="mt-4 space-y-3">
                                ${students.map(st => `
                                    <div class="bg-slate-50 p-3.5 rounded-lg flex flex-wrap justify-between items-center gap-3">
                                        <div>
                                            <div class="font-semibold text-sm text-slate-800">${st.studentName} (${st.studentId})</div>
                                            <div class="text-xs text-slate-500">ตำแหน่ง: ${st.position} | โทร: ${st.phone}</div>
                                            ${st.visitDate ? `<div class="text-xs text-teal-700 font-medium mt-1">นัดนิเทศ: ${UI_MODULE.formatThaiDate(st.visitDate)} (${st.visitType}) | เลขหนังสือ: ${st.visitDocNo}</div>` : ''}
                                        </div>
                                        <div class="flex gap-2">
                                            ${st.step < 7
                                                ? `<button onclick="ADVISOR_MODULE.openScheduleModal('${st.id}')" class="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">นัดวันนิเทศ & ออกหนังสือ</button>`
                                                : ''
                                            }
                                            ${st.step === 7
                                                ? `<button onclick="ADVISOR_MODULE.openEvaluateModal('${st.id}')" class="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">บันทึกผลประเมินนิเทศ</button>`
                                                : ''
                                            }
                                            ${st.step >= 8
                                                ? `<span class="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold">นิเทศแล้ว (${st.advisorScore}/50 คะแนน)</span>`
                                                : ''
                                            }
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // หน้าย่อย 2: เลือกบริษัทเป็นที่ปรึกษา (ขั้นที่ 6)
    function renderSelectCompany() {
        const state = STATE_MODULE.getState();
        const availableCompanies = state.companies.filter(c => !c.advisor);

        return `
            <div class="space-y-4">
                <div class="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-sm text-indigo-900">
                    <strong>ขั้นตอนที่ 6:</strong> เลือกบริษัทที่ยังไม่มีอาจารย์ดูแล เพื่อรับหน้าที่เป็นอาจารย์ที่ปรึกษาและเข้านิเทศงาน
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${availableCompanies.length === 0 ? '<p class="text-slate-500 text-sm">ไม่มีบริษัทว่างในขณะนี้</p>' : ''}
                    ${availableCompanies.map(comp => {
                        const stList = state.requests.filter(r => r.companyId === comp.id);
                        return `
                            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                                <div>
                                    <div class="flex justify-between items-start">
                                        <h4 class="font-bold text-slate-800">${comp.name}</h4>
                                        <span class="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">${comp.province}</span>
                                    </div>
                                    <p class="text-xs text-slate-500 mt-1">${comp.address}</p>
                                    <div class="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                                        <strong>นักศึกษา (${stList.length} คน):</strong> ${stList.map(s => s.studentName).join(', ') || 'ยังไม่มีนักศึกษา'}
                                    </div>
                                </div>
                                <button onclick="ADVISOR_MODULE.claimCompany('${comp.id}')" class="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium">
                                    กดเลือกเป็นที่ปรึกษาบริษัทนี้
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    function claimCompany(compId) {
        const state = STATE_MODULE.getState();
        const comp = state.companies.find(c => c.id === compId);
        const advisorName = state.currentUser.advisorName;
        comp.advisor = advisorName;

        state.requests.forEach(r => {
            if (r.companyId === compId) {
                r.advisor = advisorName;
                if (r.step < 6) r.step = 6;
            }
        });

        STATE_MODULE.saveState();
        UI_MODULE.showToast(`รับดูแล ${comp.name} เรียบร้อยแล้ว`);
        ROUTER_MODULE.navigate('advisor-my');
    }

    // ขั้นที่ 7: นัดวันนิเทศและออกหนังสือขอเข้านิเทศ
    function openScheduleModal(reqId) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        const docNo = `ศธ 0521.1/${Math.floor(300 + Math.random() * 600)}`;
        UI_MODULE.openModal(`นัดวันนิเทศ & ออกหนังสือขอเข้านิเทศ (ขั้นที่ 7)`, `
            <div class="space-y-4 text-sm">
                <p><strong>นักศึกษา:</strong> ${req.studentName} | <strong>บริษัท:</strong> ${req.companyName}</p>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-medium mb-1">วันที่เข้านิเทศ</label>
                        <input id="visit-date-input" type="date" value="2026-08-20" class="w-full border rounded-lg px-3 py-2">
                    </div>
                    <div>
                        <label class="block font-medium mb-1">รูปแบบการนิเทศ</label>
                        <select id="visit-type-input" class="w-full border rounded-lg px-3 py-2">
                            <option value="ONSITE">ลงพื้นที่ (Onsite)</option>
                            <option value="ONLINE">ออนไลน์ (Online)</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label class="block font-medium mb-1">เลขที่หนังสือขอเข้านิเทศ (ออกอัตโนมัติ)</label>
                    <input id="visit-doc-input" type="text" value="${docNo}" class="w-full border rounded-lg px-3 py-2 bg-slate-50">
                </div>
                <button onclick="ADVISOR_MODULE.confirmSchedule('${req.id}')" class="w-full bg-teal-600 hover:bg-teal-700 text-white py-2.5 rounded-lg font-medium">
                    บันทึกวันนัดหมายและออกหนังสือขอเข้านิเทศ
                </button>
            </div>
        `);
    }

    function confirmSchedule(reqId) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        req.visitDate = document.getElementById('visit-date-input').value;
        req.visitType = document.getElementById('visit-type-input').value;
        req.visitDocNo = document.getElementById('visit-doc-input').value;
        req.step = 7;

        STATE_MODULE.saveState();
        UI_MODULE.closeModal();
        UI_MODULE.showToast('บันทึกนัดหมายและสร้างหนังสือขอเข้านิเทศแล้ว');
        ROUTER_MODULE.refresh();
    }

    // ขั้นที่ 8: ประเมินการนิเทศ
    function openEvaluateModal(reqId) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        UI_MODULE.openModal(`แบบประเมินการนิเทศงาน (ขั้นที่ 8): ${req.studentName}`, `
            <div class="space-y-4 text-sm">
                <div>
                    <label class="block font-medium mb-1">คะแนนการนิเทศของอาจารย์ (เต็ม 50 คะแนน)</label>
                    <input id="advisor-score-input" type="number" min="0" max="50" value="45" class="w-full border rounded-lg px-3 py-2 text-lg font-bold text-indigo-600">
                </div>
                <div>
                    <label class="block font-medium mb-1">ข้อเสนอแนะจากการนิเทศ</label>
                    <textarea id="advisor-note-input" rows="3" class="w-full border rounded-lg px-3 py-2" placeholder="นักศึกษาปฏิบัติงานได้ดี มีความรับผิดชอบสูง..."></textarea>
                </div>
                <button onclick="ADVISOR_MODULE.confirmEvaluate('${req.id}')" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium">
                    ยืนยันผลการประเมินการนิเทศ
                </button>
            </div>
        `);
    }

    function confirmEvaluate(reqId) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        req.advisorScore = Number(document.getElementById('advisor-score-input').value);
        req.step = 8;

        STATE_MODULE.saveState();
        UI_MODULE.closeModal();
        UI_MODULE.showToast('บันทึกคะแนนประเมินการนิเทศเรียบร้อยแล้ว');
        ROUTER_MODULE.refresh();
    }

    return {
        renderMyCompanies,
        renderSelectCompany,
        claimCompany,
        openScheduleModal,
        confirmSchedule,
        openEvaluateModal,
        confirmEvaluate
    };
})();
