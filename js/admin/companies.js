/**
 * ADMIN_COMPANIES: ฟังก์ชันจัดการฐานข้อมูลสถานประกอบการ
 */
const ADMIN_COMPANIES = (() => {
    function render() {
        const { companies } = STATE_MODULE.getState();
        return `
            <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-bold text-slate-800">ฐานข้อมูลสถานประกอบการ (${companies.length} แห่ง)</h3>
                    <button onclick="ADMIN_COMPANIES.openAddModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium">+ เพิ่มบริษัทใหม่</button>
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

    function openAddModal() {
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
                <button onclick="ADMIN_COMPANIES.saveNew()" class="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium">บันทึกข้อมูลบริษัท</button>
            </div>
        `);
    }

    function saveNew() {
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

    return { render, openAddModal, saveNew };
})();
