/**
 * Display a toast notification in the top-right corner
 * @param {string} message - Message to display
 * @param {string} type - 'success' | 'error' | 'warning' | 'info'
 * @param {number} duration - Auto-dismiss in ms
 */

export function showLoader(btnElement = null) {
    let loader = document.getElementById('global-loader');
    
    // Create loader if it doesn't exist
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'global-loader';
        loader.innerHTML = `
            <div style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.8); z-index:10000; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                <div class="spinner-border text-primary" role="status"></div>
                <p class="mt-2 fw-bold text-primary">Processing...</p>
            </div>
        `;
        document.body.appendChild(loader);
    }
    
    loader.style.display = 'flex';

    // Safely disable button if provided
    if (btnElement) {
        btnElement.disabled = true;
        btnElement.dataset.originalText = btnElement.innerHTML;
        btnElement.innerHTML = `<span class="spinner-border spinner-border-sm"></span> Loading...`;
    }
}

/**
 * Hide the global loading spinner
 */
export function hideLoader() {
    const loader = document.getElementById('global-loader');
    if (loader) {
        loader.style.display = 'none';
    }

    // Safely re-enable any submit buttons found on the page
    const submitBtns = document.querySelectorAll('button[type="submit"]');
    submitBtns.forEach(btn => {
        btn.disabled = false;
        if (btn.dataset.originalText) {
            btn.innerHTML = btn.dataset.originalText;
        }
    });
}

export function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toastId = 'toast-' + Date.now();
    const bgClass = {
        success: 'bg-success',
        error: 'bg-danger',
        warning: 'bg-warning text-dark',
        info: 'bg-primary'
    }[type];

    const html = `
        <div id="${toastId}" class="toast align-items-center text-white ${bgClass} border-0 show" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', html);
    const toastElement = document.getElementById(toastId);
    
    setTimeout(() => {
        toastElement.classList.remove('show');
        setTimeout(() => toastElement.remove(), 500);
    }, duration);
}

/**
 * Set a button to loading state
 * @param {HTMLElement} btn - The button element
 * @param {HTMLElement} spinner - The spinner element inside the button
 * @param {HTMLElement} textEl - The text element inside the button
 * @param {string} loadingText - Text to show during loading
 */




/**
 * Format a Firebase timestamp or Date object to readable string
 * @param {any} timestamp 
 * @returns {string} e.g., "June 15, 2025"
 */
export function formatDate(timestamp) {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}