/**
 * STATE_MODULE: จัดการข้อมูลกลาง (Mock Database) และบันทึกลง LocalStorage
 */
const STATE_MODULE = (() => {
    const STORAGE_KEY = 'internship_system_data_v2';

    const DEFAULT_DATA = {
        currentUser: {
            role: 'admin',
            name: 'เจ้าหน้าที่ภาควิชา',
            advisorName: 'อ.ดร.มานะ รักเรียน',
            studentId: '6601001'
        },
        companies: [
            { id: 'C01', name: 'บจก. เอเอบี เทคโนโลยี', province: 'กรุงเทพมหานคร', address: '123 ถ.ประชาราษฎร์ แขวงบางซื่อ เขตบางซื่อ กทม.', advisor: null },
            { id: 'C02', name: 'บมจ. ซีดีอี กรุ๊ป', province: 'นนทบุรี', address: '88/9 ถ.งามวงศ์วาน อ.เมือง จ.นนทบุรี', advisor: 'อ.ดร.มานะ รักเรียน' },
            { id: 'C03', name: 'บจก. เอฟจีเอช ซอฟต์แวร์', province: 'กรุงเทพมหานคร', address: '55 อาคารสาทรซิตี้ เขตสาทร กทม.', advisor: null },
            { id: 'C04', name: 'บจก. ไอเจเค ดิจิทัล', province: 'ปทุมธานี', address: '99 คลองหลวง จ.ปทุมธานี', advisor: 'อ.สมศรี ใจดี' }
        ],
        requests: [
            {
                id: 'REQ001',
                studentId: '6601001',
                studentName: 'นายสมชาย ใจดี',
                phone: '081-234-5678',
                companyId: 'C01',
                companyName: 'บจก. เอเอบี เทคโนโลยี',
                position: 'Full-Stack Developer',
                contactPerson: 'คุณวิภาดา HR Manager',
                startDate: '2026-06-01',
                endDate: '2026-09-30',
                step: 1,
                requestDocNo: '',
                dispatchDocNo: '',
                visitDocNo: '',
                advisor: null,
                visitDate: '',
                visitType: 'ONSITE',
                advisorScore: null,
                companyScore: null,
                grade: null
            },
            {
                id: 'REQ002',
                studentId: '6601002',
                studentName: 'น.ส.สมหญิง รักเรียน',
                phone: '089-876-5432',
                companyId: 'C01',
                companyName: 'บจก. เอเอบี เทคโนโลยี',
                position: 'UX/UI Designer',
                contactPerson: 'คุณวิภาดา HR Manager',
                startDate: '2026-06-01',
                endDate: '2026-09-30',
                step: 4,
                requestDocNo: 'ศธ 0521.1/101',
                dispatchDocNo: '',
                visitDocNo: '',
                advisor: null,
                visitDate: '',
                visitType: 'ONSITE',
                advisorScore: null,
                companyScore: null,
                grade: null
            },
            {
                id: 'REQ003',
                studentId: '6601003',
                studentName: 'นายวิชัย มั่นคง',
                phone: '086-111-2222',
                companyId: 'C02',
                companyName: 'บมจ. ซีดีอี กรุ๊ป',
                position: 'Data Analyst',
                contactPerson: 'คุณสมศักดิ์ ฝ่ายบุคคล',
                startDate: '2026-06-01',
                endDate: '2026-09-30',
                step: 6,
                requestDocNo: 'ศธ 0521.1/102',
                dispatchDocNo: 'ศธ 0521.1/205',
                visitDocNo: '',
                advisor: 'อ.ดร.มานะ รักเรียน',
                visitDate: '',
                visitType: 'ONSITE',
                advisorScore: null,
                companyScore: null,
                grade: null
            },
            {
                id: 'REQ004',
                studentId: '6601004',
                studentName: 'น.ส.มานี มีตา',
                phone: '084-333-4444',
                companyId: 'C04',
                companyName: 'บจก. ไอเจเค ดิจิทัล',
                position: 'QA Tester',
                contactPerson: 'คุณนภา HR',
                startDate: '2026-06-01',
                endDate: '2026-09-30',
                step: 9,
                requestDocNo: 'ศธ 0521.1/103',
                dispatchDocNo: 'ศธ 0521.1/206',
                visitDocNo: 'ศธ 0521.1/301',
                advisor: 'อ.สมศรี ใจดี',
                visitDate: '2026-08-15',
                visitType: 'ONLINE',
                advisorScore: 45,
                companyScore: 48,
                grade: null
            }
        ]
    };

    let state = loadState();

    function loadState() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_DATA));
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULT_DATA));
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn('LocalStorage not available', e);
        }
    }

    function resetDemo() {
        state = JSON.parse(JSON.stringify(DEFAULT_DATA));
        saveState();
        UI_MODULE.showToast('รีเซ็ตข้อมูลจำลองกลับเป็นค่าเริ่มต้นแล้ว', 'info');
        ROUTER_MODULE.refresh();
    }

    const STEP_LABELS = {
        1: { text: '1. รอตรวจคำร้อง', color: 'bg-amber-100 text-amber-800' },
        2: { text: '2-3. ออกหนังสือขอความอนุเคราะห์แล้ว', color: 'bg-blue-100 text-blue-800' },
        4: { text: '4. ส่งใบตอบรับแล้ว (รอใบส่งตัว)', color: 'bg-purple-100 text-purple-800' },
        5: { text: '5. กำลังฝึกงาน (รออาจารย์เลือก)', color: 'bg-cyan-100 text-cyan-800' },
        6: { text: '6. มีอาจารย์ที่ปรึกษาแล้ว', color: 'bg-indigo-100 text-indigo-800' },
        7: { text: '7. นัดวันนิเทศแล้ว', color: 'bg-teal-100 text-teal-800' },
        8: { text: '8. นิเทศเสร็จสิ้น (รอใบประเมินบริษัท)', color: 'bg-emerald-100 text-emerald-800' },
        9: { text: '9. ส่งใบประเมินแล้ว / เสร็จสมบูรณ์', color: 'bg-green-100 text-green-800' }
    };

    return {
        getState: () => state,
        saveState,
        resetDemo,
        STEP_LABELS
    };
})();
