(function () {
  const Storage = window.CartShareStorage;
  const Utils = window.CartShareUtils;
  const App = window.CartShareApp;
  const Rooms = window.CartShareRooms;
  const Cart = window.CartShareCart;
  const Activity = window.CartShareActivity;

  const context = App.initShell("room");
  if (!context) return;
  let editingId = null;

  const itemModal = document.getElementById("itemModal");
  const settingsModal = document.getElementById("settingsModal");

  function openItemModal(item) {
    editingId = item?.id || null;
    document.getElementById("itemModalTitle").textContent = item ? "Edit item" : "Add item";
    document.getElementById("itemModalEyebrow").textContent = item ? "Update shared cart" : "Shared cart";
    document.getElementById("itemSubmit").textContent = item ? "Save changes" : "Add item";
    document.getElementById("itemName").value = item?.name || "";
    document.getElementById("itemQuantity").value = item?.quantity || 1;
    document.getElementById("itemPrice").value = item?.price || "";
    document.getElementById("itemCategory").value = item?.category || "Groceries";
    document.getElementById("itemError").classList.remove("visible");
    itemModal.showModal();
  }

  document.getElementById("addItemButton").addEventListener("click", () => openItemModal());
  document.querySelectorAll("[data-close-item]").forEach(button => button.addEventListener("click", () => itemModal.close()));
  document.getElementById("itemForm").addEventListener("submit", event => {
    event.preventDefault();
    const room = App.getActiveRoom();
    if (!room) return;
    const data = new FormData(event.currentTarget);
    const values = { name: data.get("name"), quantity: data.get("quantity"), price: data.get("price"), category: data.get("category") };
    const result = editingId ? Cart.editItem(room, context.user, editingId, values) : Cart.addItem(room, context.user, values);
    if (!result.ok) {
      const error = document.getElementById("itemError");
      error.textContent = result.message;
      error.classList.add("visible");
      return;
    }
    itemModal.close();
    Utils.toast(editingId ? "Item updated" : "Item added");
    render();
  });

  function filteredItems(room) {
    const search = document.getElementById("itemSearch").value.trim().toLowerCase();
    const category = document.getElementById("categoryFilter").value;
    const status = document.getElementById("statusFilter").value;
    const sort = document.getElementById("sortItems").value;
    let items = [...(room.items || [])];
    if (search) items = items.filter(item => item.name.toLowerCase().includes(search));
    if (category !== "all") items = items.filter(item => item.category === category);
    if (status === "purchased") items = items.filter(item => item.purchased);
    if (status === "unpurchased") items = items.filter(item => !item.purchased);
    if (sort === "name") items.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "price-high") items.sort((a, b) => b.price * b.quantity - a.price * a.quantity);
    if (sort === "price-low") items.sort((a, b) => a.price * a.quantity - b.price * b.quantity);
    return items;
  }

  function renderCart(room) {
    const list = document.getElementById("cartList");
    const items = filteredItems(room);
    if (!items.length) {
      list.innerHTML = `<div class="empty-state"><div class="empty-icon"><i class="fa-solid fa-basket-shopping"></i></div><h3>No items found</h3><p>${room.items?.length ? "Try changing the search or filters." : "Add the first item to start your shared cart."}</p></div>`;
      return;
    }
    list.innerHTML = items.map(item => `
      <article class="cart-item ${item.purchased ? "purchased" : ""}" data-item-id="${item.id}">
        <button class="item-check" data-cart-action="purchase" aria-label="${item.purchased ? "Mark unpurchased" : "Mark purchased"}"><i class="fa-solid fa-check"></i></button>
        <div class="item-main"><strong>${Utils.escapeHTML(item.name)}</strong><small>Added by ${Utils.escapeHTML(item.addedByName)}</small></div>
        <div class="item-category"><span class="category-chip">${Utils.escapeHTML(item.category)}</span></div>
        <div class="quantity-control"><button data-cart-action="decrease" aria-label="Decrease quantity">−</button><span>${Number(item.quantity)}</span><button data-cart-action="increase" aria-label="Increase quantity">+</button></div>
        <div class="item-price"><strong>${Utils.formatMoney(Number(item.quantity) * Number(item.price))}</strong><small>${Utils.formatMoney(item.price)} each</small></div>
        <div class="item-actions"><button data-cart-action="edit" aria-label="Edit item"><i class="fa-solid fa-pen"></i></button><button class="delete" data-cart-action="delete" aria-label="Remove item"><i class="fa-solid fa-trash"></i></button></div>
      </article>`).join("");
  }

  function renderMembers(room) {
    document.getElementById("memberCount").textContent = room.members?.length || 0;
    document.getElementById("memberList").innerHTML = (room.members || []).map(member => `
      <div class="member-row"><div class="member-avatar-large">${Utils.initials(member.name)}</div><div class="member-copy"><strong>${Utils.escapeHTML(member.name)}${member.id === context.user.id ? " (You)" : ""}</strong><small>${member.status || "Active"}</small></div><span class="role-chip">${Utils.escapeHTML(member.role)}</span></div>`).join("");
  }

  function render() {
    const room = App.getActiveRoom();
    document.getElementById("roomEmpty").hidden = Boolean(room);
    document.getElementById("roomContent").hidden = !room;
    if (!room) return;
    document.getElementById("roomTitle").textContent = room.name;
    document.getElementById("roomCodeText").textContent = room.code;
    document.querySelectorAll("[data-room-name]").forEach(element => element.textContent = room.name);
    const items = room.items || [];
    document.getElementById("uniqueItemCount").textContent = items.length;
    document.getElementById("totalQuantity").textContent = items.reduce((sum, item) => sum + Number(item.quantity), 0);
    const cartTotal = Cart.total(room);
    document.getElementById("cartTotal").textContent = Utils.formatMoney(cartTotal);
    document.getElementById("roomCartTotal").textContent = Utils.formatMoney(cartTotal);
    document.getElementById("roomThreshold").textContent = `of ${Utils.formatMoney(room.threshold)}`;
    const percent = room.threshold > 0 ? Math.min(100, cartTotal / room.threshold * 100) : 100;
    document.getElementById("roomProgress").style.width = percent + "%";
    const remaining = room.threshold - cartTotal;
    const message = document.getElementById("roomThresholdMessage");
    message.textContent = remaining <= 0 ? "Free delivery unlocked!" : `Add ${Utils.formatMoney(remaining)} more to unlock.`;
    message.classList.toggle("success", remaining <= 0);
    renderCart(room);
    renderMembers(room);
    Activity.render(document.getElementById("roomActivity"), room.activities, 20);
  }

  document.getElementById("cartList").addEventListener("click", async event => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const row = button.closest("[data-item-id]");
    const room = App.getActiveRoom();
    if (!room || !row) return;
    const itemId = row.dataset.itemId;
    const action = button.dataset.cartAction;
    if (action === "edit") {
      openItemModal(room.items.find(item => item.id === itemId));
    } else if (action === "delete") {
      const item = room.items.find(candidate => candidate.id === itemId);
      if (await Utils.confirmAction("Remove item?", `Remove ${item?.name || "this item"} from the shared cart?`, "Remove")) {
        Cart.removeItem(room, context.user, itemId);
        Utils.toast("Item removed");
        render();
      }
    } else if (action === "purchase") {
      const item = room.items.find(candidate => candidate.id === itemId);
      Cart.setPurchased(room, context.user, itemId, !item.purchased);
      render();
    } else if (action === "increase" || action === "decrease") {
      Cart.changeQuantity(room, context.user, itemId, action === "increase" ? 1 : -1);
      render();
    }
  });

  ["itemSearch", "categoryFilter", "statusFilter", "sortItems"].forEach(id => document.getElementById(id).addEventListener("change", render));
  document.getElementById("itemSearch").addEventListener("input", render);

  async function copyCode() {
    const room = App.getActiveRoom();
    if (!room) return;
    await Utils.copyText(room.code);
    Utils.toast("Room code copied");
  }
  document.getElementById("copyRoomCode").addEventListener("click", copyCode);

  document.getElementById("settingsButton").addEventListener("click", () => {
    const room = App.getActiveRoom();
    if (!room) return;
    document.getElementById("settingsName").value = room.name;
    document.getElementById("settingsThreshold").value = room.threshold;
    document.getElementById("settingsCode").textContent = room.code;
    settingsModal.showModal();
  });
  document.querySelectorAll("[data-close-settings]").forEach(button => button.addEventListener("click", () => settingsModal.close()));
  document.getElementById("settingsCopy").addEventListener("click", copyCode);

  document.getElementById("settingsForm").addEventListener("submit", event => {
    event.preventDefault();
    const room = App.getActiveRoom();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const threshold = Number(data.get("threshold"));
    if (name.length < 2) { Utils.toast("Room name must be at least 2 characters", "info"); return; }
    if (!Number.isFinite(threshold) || threshold < 0) { Utils.toast("Threshold must be zero or more", "info"); return; }
    room.name = name;
    room.threshold = threshold;
    Rooms.addActivity(room, context.user, "settings", "changed room settings");
    const rooms = Storage.read("rooms", []);
    const index = rooms.findIndex(candidate => candidate.code === room.code);
    if (index >= 0) rooms[index] = room;
    Storage.write("rooms", rooms);
    settingsModal.close();
    Utils.toast("Room settings saved");
    render();
  });

  document.getElementById("clearCartButton").addEventListener("click", async () => {
    const room = App.getActiveRoom();
    if (!room) return;
    if (await Utils.confirmAction("Clear the cart?", "All cart items will be permanently removed.", "Clear cart")) {
      room.items = [];
      Rooms.addActivity(room, context.user, "clear", "cleared the shopping cart");
      const rooms = Storage.read("rooms", []);
      const index = rooms.findIndex(candidate => candidate.code === room.code);
      if (index >= 0) rooms[index] = room;
      Storage.write("rooms", rooms);
      settingsModal.close();
      Utils.toast("Cart cleared");
      render();
    }
  });

  document.getElementById("leaveRoomButton").addEventListener("click", async () => {
    const room = App.getActiveRoom();
    if (!room) return;
    if (await Utils.confirmAction("Leave this room?", "You will lose access until you join with the room code again.", "Leave room")) {
      Rooms.leaveRoom(room, context.user);
      settingsModal.close();
      Utils.toast("You left the room");
      setTimeout(() => window.location.href = "dashboard.html", 250);
    }
  });

  document.getElementById("resetAppButton").addEventListener("click", async () => {
    if (await Utils.confirmAction("Reset application data?", "This deletes all accounts, rooms, carts, and settings on this browser.", "Reset everything")) {
      Storage.reset();
      window.location.replace("register.html");
    }
  });

  window.addEventListener("cartshare:update", render);
  render();
})();
