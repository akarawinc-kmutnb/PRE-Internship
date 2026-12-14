/**
 * ADMIN_GRADES: ฟังก์ชันสรุปคะแนนประเมิน ตัดเกรด และ Export CSV (ขั้นที่ 9)
 */
const ADMIN_GRADES = (() => {
    function render() {
        const { requests } = STATE_MODULE.getState();
        return `
            <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div class="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 class="font-bold text-slate-800">สรุปคะแนนประเมินและตัดเกรด (ขั้นที่ 9)</h3>
                    <button onclick="ADMIN_GRADES.exportCsv()" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-medium">Export CSV ส่งทะเบียน</button>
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
                                                    ? `<button onclick="ADMIN_GRADES.approve('${r.id}')" class="bg-indigo-600 text-white px-3 py-1 rounded text-xs">ยืนยันเกรด S</button>`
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

    function approve(reqId) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        req.grade = 'S';
        STATE_MODULE.saveState();
        UI_MODULE.showToast(`ยืนยันผลการฝึกงาน (S) ของ ${req.studentName} เรียบร้อยแล้ว`);
        ROUTER_MODULE.refresh();
    }

    function exportCsv() {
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

    return { render, approve, exportCsv };
})();
