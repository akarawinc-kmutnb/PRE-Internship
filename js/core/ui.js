/**
 * UI_MODULE: จัดการ Modal, Toast Notification และการแปลงวันที่ภาษาไทย
 */
const UI_MODULE = (() => {
    function openModal(title, bodyHtml) {
        document.getElementById('modal-title').innerText = title;
        document.getElementById('modal-body').innerHTML = bodyHtml;
        const modal = document.getElementById('app-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    function closeModal() {
        const modal = document.getElementById('app-modal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }

    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const colors = {
            success: 'bg-emerald-600 text-white',
            info: 'bg-indigo-600 text-white',
            warning: 'bg-amber-500 text-white'
        };
        const toast = document.createElement('div');
        toast.className = `${colors[type] || colors.success} px-4 py-3 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2 transition-all duration-300`;
        toast.innerHTML = `<span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('opacity-0', 'translate-y-2');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    function formatThaiDate(dateStr) {
        if (!dateStr) return '-';
        const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
        const d = new Date(dateStr);
        if (isNaN(d)) return dateStr;
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`;
    }

    function copyCurrentPageLink() {
        const url = window.location.href;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(url).then(() => {
                showToast('คัดลอกลิงก์หน้าย่อยนี้แล้ว! นำไปวางใน Google Sites ได้เลย', 'info');
            });
        } else {
            showToast('URL ปัจจุบัน: ' + url, 'info');
        }
    }

    return {
        openModal,
        closeModal,
        showToast,
        formatThaiDate,
        copyCurrentPageLink
    };
})();
