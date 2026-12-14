/**
 * ROUTER_MODULE: ควบคุมการสลับหน้าย่อยผ่าน URL Hash และเชื่อมโยงกับไฟล์แต่ละฟังก์ชัน
 */
const ROUTER_MODULE = (() => {
    const ROUTES = {
        'admin-overview': {
            title: 'ภาพรวมคำร้องฝึกงาน (Admin Dashboard)',
            render: () => ADMIN_DASHBOARD.render()
        },
        'admin-companies': {
            title: 'ฐานข้อมูลสถานประกอบการ',
            render: () => ADMIN_COMPANIES.render()
        },
        'admin-grades': {
            title: 'สรุปคะแนนประเมินและตัดเกรด (ขั้นที่ 9)',
            render: () => ADMIN_GRADES.render()
        },
        'advisor-my': {
            title: 'บริษัทในความดูแล & นัดนิเทศ (ขั้นที่ 7-8)',
            render: () => ADVISOR_MY_COMPANIES.render()
        },
        'advisor-select': {
            title: 'เลือกบริษัทเป็นที่ปรึกษา (ขั้นที่ 6)',
            render: () => ADVISOR_SELECT_COMPANY.render()
        },
        'student-tracker': {
            title: 'ติดตามสถานะการฝึกงาน 9 ขั้นตอน',
            render: () => STUDENT_TRACKER.render()
        },
        'student-apply': {
            title: 'ยื่นคำร้องขอฝึกงานใหม่ (ขั้นที่ 1)',
            render: () => STUDENT_APPLY.render()
        }
    };

    let currentRoute = 'admin-overview';

    function navigate(routeKey) {
        if (!ROUTES[routeKey]) routeKey = 'admin-overview';
        currentRoute = routeKey;
        window.location.hash = routeKey;
        refresh();
    }

    function refresh() {
        const route = ROUTES[currentRoute] || ROUTES['admin-overview'];
        document.getElementById('page-title').innerText = route.title;
        document.getElementById('page-hash-badge').innerText = '#' + currentRoute;
        document.getElementById('main-content').innerHTML = route.render();

        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.toggle('active', el.dataset.route === currentRoute);
        });
    }

    function init() {
        const hash = window.location.hash.replace('#', '');
        if (hash && ROUTES[hash]) {
            currentRoute = hash;
        }
        window.addEventListener('hashchange', () => {
            const newHash = window.location.hash.replace('#', '');
            if (ROUTES[newHash]) {
                currentRoute = newHash;
                refresh();
            }
        });
        refresh();
    }

    return {
        navigate,
        refresh,
        init
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    ROUTER_MODULE.init();
});
