(function () {
  const Storage = window.CartShareStorage;
  const Utils = window.CartShareUtils;
  const App = window.CartShareApp;
  const Cart = window.CartShareCart;

  const context = App.initShell("receipt");
  if (!context) return;

  function render() {
    const room = App.getActiveRoom();
    document.getElementById("receiptEmpty").hidden = Boolean(room);
    document.getElementById("receiptContent").hidden = !room;
    if (!room) return;

    document.querySelectorAll("[data-room-name]").forEach(element => element.textContent = room.name);
    document.getElementById("receiptDate").textContent = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    document.getElementById("receiptRoomName").textContent = room.name;
    document.getElementById("receiptRoomCode").textContent = room.code;
    document.getElementById("receiptMemberCount").textContent = (room.members || []).map(member => member.name).join(", ") || "No members";

    const items = room.items || [];
    document.getElementById("receiptItems").innerHTML = items.length ? items.map(item => `
      <tr><td><strong>${Utils.escapeHTML(item.name)}</strong></td><td>${Number(item.quantity)}</td><td>${Utils.formatMoney(item.price)}</td><td>${Utils.escapeHTML(item.addedByName)}</td><td><span class="receipt-status ${item.purchased ? "purchased" : ""}">${item.purchased ? "Purchased" : "Unpurchased"}</span></td><td><strong>${Utils.formatMoney(Number(item.quantity) * Number(item.price))}</strong></td></tr>`).join("") : `<tr><td colspan="6" style="text-align:center;color:#7c7b91">No items in this room.</td></tr>`;

    const summary = Cart.expenseSummary(room);
    document.getElementById("receiptGrandTotal").textContent = Utils.formatMoney(summary.cartTotal);
    document.getElementById("receiptPurchasedTotal").textContent = Utils.formatMoney(summary.purchasedTotal);
    document.getElementById("receiptGrandTotalFinal").textContent = Utils.formatMoney(summary.cartTotal);

    const mode = document.getElementById("splitMode").value;
    if (mode === "equal") {
      document.getElementById("expenseSummary").innerHTML = (summary.members || []).map(member => `
        <div class="expense-row"><span>${Utils.escapeHTML(member.name)}</span><span>${Utils.formatMoney(summary.equal)}</span></div>`).join("") || `<div class="expense-row"><span>No members</span><span>${Utils.formatMoney(0)}</span></div>`;
    } else {
      const owed = {};
      (summary.members || []).forEach(member => owed[member.name] = 0);
      items.forEach(item => owed[item.addedByName] = (owed[item.addedByName] || 0) + 0);
      document.getElementById("expenseSummary").innerHTML = (summary.members || []).map(member => {
        const addedValue = summary.contributions[member.name] || 0;
        return `<div class="expense-row"><span>${Utils.escapeHTML(member.name)} <small>(added ${Utils.formatMoney(addedValue)})</small></span><span>${Utils.formatMoney(addedValue)}</span></div>`;
      }).join("") || `<div class="expense-row"><span>No members</span><span>${Utils.formatMoney(0)}</span></div>`;
    }
  }

  document.getElementById("splitMode").addEventListener("change", render);
  document.getElementById("printReceipt").addEventListener("click", () => window.print());
  window.addEventListener("cartshare:update", render);
  render();
})();
