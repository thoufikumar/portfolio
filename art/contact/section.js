/* Art Contact Section JS */

export function init() {
    const form = document.getElementById('art-contact-form');
    if (form) {
        form.addEventListener('submit', handleSubmit);
    }
}

function handleSubmit(e) {
    e.preventDefault();

    const btn = e.target.querySelector('.btn-submit');
    const originalText = btn.textContent;

    btn.textContent = 'Inquiry Sent! ✓';
    btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';

    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        e.target.reset();
    }, 2000);
}
