/**
 * ADMIN_DASHBOARD: หน้าตารางภาพรวมคำร้องฝึกงานและการ์ด KPI
 */
const ADMIN_DASHBOARD = (() => {
    let currentFilterStep = 'ALL';

    function render() {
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
                    ${renderKpiCard('1. รอตรวจคำร้อง', countStep1, currentFilterStep == 1, '1', 'border-amber-400')}
                    ${renderKpiCard('2-3. รอใบตอบรับ', countStep2, currentFilterStep == 2, '2', 'border-blue-400')}
                    ${renderKpiCard('4. รอออกใบส่งตัว', countStep4, currentFilterStep == 4, '4', 'border-purple-400')}
                    ${renderKpiCard('5-8. กำลังฝึกงาน', countActive, currentFilterStep === 'ACTIVE', 'ACTIVE', 'border-cyan-400')}
                    ${renderKpiCard('9. รอสรุปเกรด', countStep9, currentFilterStep == 9, '9', 'border-emerald-400')}
                </div>

                <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div class="p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
                        <h3 class="font-bold text-slate-800">รายการคำร้องฝึกงานทั้งหมด (${filtered.length} รายการ)</h3>
                        ${currentFilterStep !== 'ALL' ? `<button onclick="ADMIN_DASHBOARD.setFilter('ALL')" class="text-xs text-indigo-600 hover:underline">แสดงทั้งหมด</button>` : ''}
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                                    <th class="p-3.5">รหัส นศ.</th>
                                    <th class="p-3.5">ชื่อ-สกุล</th>
                                    <th class="p-3.5">สถานประกอบการ</th>
                                    <th class="p-3.5">เอกสารที่ออกแล้ว</th>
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
                                            <td class="p-3.5">
                                                <div class="flex flex-wrap gap-1">
                                                    ${req.requestDocNo ? `<button onclick="DOC_MODULE.openDocumentViewer('${req.id}', 'REQUEST')" class="text-[11px] bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-0.5 rounded border border-blue-200">ขอความอนุเคราะห์</button>` : ''}
                                                    ${req.dispatchDocNo ? `<button onclick="DOC_MODULE.openDocumentViewer('${req.id}', 'DISPATCH')" class="text-[11px] bg-purple-50 text-purple-700 hover:bg-purple-100 px-2 py-0.5 rounded border border-purple-200">หนังสือส่งตัว</button>` : ''}
                                                    ${req.visitDocNo ? `<button onclick="DOC_MODULE.openDocumentViewer('${req.id}', 'VISIT')" class="text-[11px] bg-teal-50 text-teal-700 hover:bg-teal-100 px-2 py-0.5 rounded border border-teal-200">ขอเข้านิเทศ</button>` : ''}
                                                    ${!req.requestDocNo && !req.dispatchDocNo && !req.visitDocNo ? '<span class="text-xs text-slate-400">-</span>' : ''}
                                                </div>
                                            </td>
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
            <div onclick="ADMIN_DASHBOARD.setFilter('${filterVal}')" class="cursor-pointer bg-white p-4 rounded-xl border-l-4 ${borderClass} shadow-sm hover:shadow transition ${isActive ? 'ring-2 ring-indigo-500 bg-indigo-50/30' : ''}">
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
            return `<button onclick="ADMIN_LETTER_GENERATOR.openModal('${req.id}', 'REQUEST')" class="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium">ตรวจ & ออกหนังสือขอความอนุเคราะห์</button>`;
        }
        if (req.step === 4) {
            return `<button onclick="ADMIN_LETTER_GENERATOR.openModal('${req.id}', 'DISPATCH')" class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">ตรวจใบตอบรับ & ออกใบส่งตัว</button>`;
        }
        if (req.step === 9 && !req.grade) {
            return `<button onclick="ROUTER_MODULE.navigate('admin-grades')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">ยืนยันผลการฝึกงาน</button>`;
        }
        return `<button onclick="ADMIN_LETTER_GENERATOR.viewDetailModal('${req.id}')" class="text-slate-600 hover:text-indigo-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs">ดูรายละเอียด</button>`;
    }

    return { render, setFilter };
})();
