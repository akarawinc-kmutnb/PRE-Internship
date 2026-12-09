/**
 * ROUTER_MODULE: ควบคุมการสลับหน้าย่อยผ่าน URL Hash (#admin-overview, #advisor-my ฯลฯ)
 * รองรับการฝังแยกหน้าใน Google Sites
 */
const ROUTER_MODULE = (() => {
    const ROUTES = {
        'admin-overview': {
            title: 'ภาพรวมคำร้องฝึกงาน (Admin Dashboard)',
            role: 'admin',
            render: () => ADMIN_MODULE.renderOverview()
        },
        'admin-companies': {
            title: 'ฐานข้อมูลสถานประกอบการ',
            role: 'admin',
            render: () => ADMIN_MODULE.renderCompanies()
        },
        'admin-grades': {
            title: 'สรุปคะแนนประเมินและตัดเกรด (ขั้นที่ 9)',
            role: 'admin',
            render: () => ADMIN_MODULE.renderGrades()
        },
        'advisor-my': {
            title: 'บริษัทในความดูแล & นัดนิเทศ (ขั้นที่ 7-8)',
            role: 'advisor',
            render: () => ADVISOR_MODULE.renderMyCompanies()
        },
        'advisor-select': {
            title: 'เลือกบริษัทเป็นที่ปรึกษา (ขั้นที่ 6)',
            role: 'advisor',
            render: () => ADVISOR_MODULE.renderSelectCompany()
        },
        'student-tracker': {
            title: 'ติดตามสถานะการฝึกงาน 9 ขั้นตอน',
            role: 'student',
            render: () => STUDENT_MODULE.renderTracker()
        },
        'student-apply': {
            title: 'ยื่นคำร้องขอฝึกงานใหม่ (ขั้นที่ 1)',
            role: 'student',
            render: () => STUDENT_MODULE.renderApplyForm()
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

        // Update active state in sidebar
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
