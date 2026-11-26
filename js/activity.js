(function () {
  const Utils = window.CartShareUtils;

  const icons = {
    join: "fa-user-plus",
    leave: "fa-user-minus",
    add: "fa-plus",
    edit: "fa-pen",
    remove: "fa-trash",
    purchase: "fa-circle-check",
    settings: "fa-sliders",
    clear: "fa-broom"
  };

  function render(container, activities, limit) {
    if (!container) return;
    const visible = Array.isArray(activities) ? activities.slice(0, limit || activities.length) : [];
    if (!visible.length) {
      container.innerHTML = `<div class="empty-state small"><div class="empty-icon"><i class="fa-solid fa-clock-rotate-left"></i></div><h3>No activity yet</h3><p>Room actions will appear here.</p></div>`;
      return;
    }
    container.innerHTML = visible.map(activity => `
      <div class="activity-row">
        <div class="activity-icon ${Utils.escapeHTML(activity.type)}"><i class="fa-solid ${icons[activity.type] || "fa-circle"}"></i></div>
        <div class="activity-copy"><p><strong>${Utils.escapeHTML(activity.userName)}</strong> ${Utils.escapeHTML(activity.action)}</p><time>${Utils.formatTime(activity.timestamp)}</time></div>
      </div>`).join("");
  }

  window.CartShareActivity = { render };
})();
