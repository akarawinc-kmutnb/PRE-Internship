/**
 * ADVISOR_EVALUATE: ฟังก์ชันบันทึกคะแนนการนิเทศงานของอาจารย์ (ขั้นที่ 8)
 */
const ADVISOR_EVALUATE = (() => {
    function openModal(reqId) {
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
                <button onclick="ADVISOR_EVALUATE.confirm('${req.id}')" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium">
                    ยืนยันผลการประเมินการนิเทศ
                </button>
            </div>
        `);
    }

    function confirm(reqId) {
        const state = STATE_MODULE.getState();
        const req = state.requests.find(r => r.id === reqId);
        req.advisorScore = Number(document.getElementById('advisor-score-input').value);
        req.step = 8;

        STATE_MODULE.saveState();
        UI_MODULE.closeModal();
        UI_MODULE.showToast('บันทึกคะแนนประเมินการนิเทศเรียบร้อยแล้ว');
        ROUTER_MODULE.refresh();
    }

    return { openModal, confirm };
})();
