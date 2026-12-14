/**
 * ADVISOR_SELECT_COMPANY: ฟังก์ชันอาจารย์กดเลือกบริษัทเป็นที่ปรึกษา (ขั้นที่ 6)
 */
const ADVISOR_SELECT_COMPANY = (() => {
    function render() {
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
                                <button onclick="ADVISOR_SELECT_COMPANY.claim('${comp.id}')" class="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium">
                                    กดเลือกเป็นที่ปรึกษาบริษัทนี้
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    function claim(compId) {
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

    return { render, claim };
})();
