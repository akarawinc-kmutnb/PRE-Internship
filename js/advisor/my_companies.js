/**
 * ADVISOR_MY_COMPANIES: หน้ารายการบริษัทในความดูแลของอาจารย์
 */
const ADVISOR_MY_COMPANIES = (() => {
    function render() {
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
                                        <div class="flex flex-wrap gap-2">
                                            ${st.visitDocNo ? `<button onclick="DOC_MODULE.openDocumentViewer('${st.id}', 'VISIT')" class="bg-white hover:bg-teal-50 text-teal-700 border border-teal-200 px-3 py-1.5 rounded-lg text-xs font-medium">ดูหนังสือขอเข้านิเทศ</button>` : ''}
                                            ${st.step < 7
                                                ? `<button onclick="ADVISOR_SCHEDULE.openModal('${st.id}')" class="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">นัดวันนิเทศ & ออกหนังสือ</button>`
                                                : ''
                                            }
                                            ${st.step === 7
                                                ? `<button onclick="ADVISOR_EVALUATE.openModal('${st.id}')" class="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">บันทึกผลประเมินนิเทศ</button>`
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

    return { render };
})();
