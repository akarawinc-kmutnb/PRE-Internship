/**
 * STUDENT_APPLY: ฟอร์มยื่นคำร้องขอฝึกงานสำหรับนักศึกษา (ขั้นที่ 1)
 */
const STUDENT_APPLY = (() => {
    function render() {
        const { companies } = STATE_MODULE.getState();
        return `
            <div class="max-w-2xl bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 class="font-bold text-lg text-slate-800 mb-4">ยื่นคำร้องขอฝึกงาน (ขั้นตอนที่ 1)</h3>
                <div class="space-y-4 text-sm">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block font-medium mb-1">รหัสนักศึกษา</label>
                            <input id="apply-stid" type="text" value="6601099" class="w-full border rounded-lg px-3 py-2">
                        </div>
                        <div>
                            <label class="block font-medium mb-1">ชื่อ-นามสกุล</label>
                            <input id="apply-name" type="text" value="นายทดสอบ ระบบใหม่" class="w-full border rounded-lg px-3 py-2">
                        </div>
                    </div>
                    <div>
                        <label class="block font-medium mb-1">เลือกสถานประกอบการ</label>
                        <select id="apply-comp" class="w-full border rounded-lg px-3 py-2">
                            ${companies.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block font-medium mb-1">ตำแหน่งที่ฝึกงาน</label>
                            <input id="apply-pos" type="text" value="Software Engineer Intern" class="w-full border rounded-lg px-3 py-2">
                        </div>
                        <div>
                            <label class="block font-medium mb-1">เรียน (ผู้รับหนังสือ)</label>
                            <input id="apply-contact" type="text" value="ผู้จัดการฝ่ายทรัพยากรบุคคล" class="w-full border rounded-lg px-3 py-2">
                        </div>
                    </div>
                    <button onclick="STUDENT_APPLY.submit()" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium">
                        ส่งคำร้องขอฝึกงานให้ภาควิชา
                    </button>
                </div>
            </div>
        `;
    }

    function submit() {
        const state = STATE_MODULE.getState();
        const studentId = document.getElementById('apply-stid').value.trim();
        const studentName = document.getElementById('apply-name').value.trim();
        const companyId = document.getElementById('apply-comp').value;
        const comp = state.companies.find(c => c.id === companyId);
        const position = document.getElementById('apply-pos').value.trim();
        const contactPerson = document.getElementById('apply-contact').value.trim();

        state.requests.unshift({
            id: 'REQ' + Date.now(),
            studentId,
            studentName,
            phone: '080-000-0000',
            companyId,
            companyName: comp.name,
            position,
            contactPerson,
            startDate: '2026-06-01',
            endDate: '2026-09-30',
            step: 1,
            requestDocNo: '',
            requestDocDate: '',
            dispatchDocNo: '',
            dispatchDocDate: '',
            visitDocNo: '',
            visitDocDate: '',
            advisor: comp.advisor || null,
            visitDate: '',
            visitType: 'ONSITE',
            advisorScore: null,
            companyScore: null,
            grade: null
        });

        state.currentUser.studentId = studentId;
        STATE_MODULE.saveState();
        UI_MODULE.showToast('ยื่นคำร้องขอฝึกงานเรียบร้อยแล้ว!');
        ROUTER_MODULE.navigate('student-tracker');
    }

    return { render, submit };
})();
