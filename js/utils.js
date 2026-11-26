(function () {
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;"
    })[character]);
  }

  function initials(name) {
    return String(name || "U").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  }

  function formatMoney(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatTime(timestamp) {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return Math.floor(seconds / 60) + " minutes ago";
    if (seconds < 86400) return Math.floor(seconds / 3600) + " hours ago";
    if (seconds < 604800) return Math.floor(seconds / 86400) + " days ago";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  function generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  function confirmAction(title, message, confirmText = "Confirm") {
    return new Promise(resolve => {
      const modal = document.createElement("div");
      modal.className = "confirm-backdrop";
      modal.innerHTML = `
        <div class="confirm-dialog" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}">
          <div class="confirm-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <h3>${escapeHTML(title)}</h3>
          <p>${escapeHTML(message)}</p>
          <div class="confirm-actions">
            <button type="button" class="btn btn-light" data-confirm="cancel">Cancel</button>
            <button type="button" class="btn btn-danger" data-confirm="yes">${escapeHTML(confirmText)}</button>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener("click", event => {
        if (!event.target.closest("[data-confirm]")) return;
        const result = event.target.dataset.confirm === "yes";
        modal.remove();
        resolve(result);
      });
    });
  }

  function toast(message, type = "success") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toastElement = document.createElement("div");
    toastElement.className = `app-toast ${type}`;
    toastElement.innerHTML = `<i class="fa-solid ${type === "success" ? "fa-circle-check" : "fa-circle-info"}"></i><span>${escapeHTML(message)}</span>`;
    container.appendChild(toastElement);
    setTimeout(() => toastElement.classList.add("show"), 10);
    setTimeout(() => {
      toastElement.classList.remove("show");
      setTimeout(() => toastElement.remove(), 250);
    }, 3200);
  }

  function copyText(text) {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    return Promise.resolve();
  }

  window.CartShareUtils = { escapeHTML, initials, formatMoney, formatTime, generateRoomCode, confirmAction, toast, copyText };
})();
