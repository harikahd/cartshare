(function () {
  const Storage = window.CartShareStorage;
  const Utils = window.CartShareUtils;
  const Rooms = window.CartShareRooms;

  function total(room) {
    return (room?.items || []).reduce((sum, item) => sum + Number(item.quantity) * Number(item.price), 0);
  }

  function purchasedTotal(room) {
    return (room?.items || []).filter(item => item.purchased).reduce((sum, item) => sum + Number(item.quantity) * Number(item.price), 0);
  }

  function updateRoom(room) {
    const rooms = Storage.read("rooms", []);
    const index = rooms.findIndex(candidate => candidate.code === room.code);
    if (index >= 0) rooms[index] = room;
    Storage.write("rooms", rooms);
  }

  function addItem(room, user, values) {
    const name = String(values.name || "").trim();
    const quantity = Number(values.quantity);
    const price = Number(values.price);
    if (!name) return { ok: false, message: "Item name is required." };
    if (!Number.isInteger(quantity) || quantity < 1) return { ok: false, message: "Quantity must be a positive whole number." };
    if (!Number.isFinite(price) || price < 0) return { ok: false, message: "Price must be zero or more." };
    if (!room.items) room.items = [];
    room.items.unshift({
      id: Storage.uid("item"), name, quantity, price,
      category: values.category || "Other", addedById: user.id, addedByName: user.name,
      timestamp: new Date().toISOString(), purchased: false
    });
    Rooms.addActivity(room, user, "add", `added ${name}`);
    updateRoom(room);
    return { ok: true };
  }

  function editItem(room, user, itemId, values) {
    const item = room.items.find(candidate => candidate.id === itemId);
    if (!item) return { ok: false, message: "Item no longer exists." };
    const name = String(values.name || "").trim();
    const quantity = Number(values.quantity);
    const price = Number(values.price);
    if (!name) return { ok: false, message: "Item name is required." };
    if (!Number.isInteger(quantity) || quantity < 1) return { ok: false, message: "Quantity must be a positive whole number." };
    if (!Number.isFinite(price) || price < 0) return { ok: false, message: "Price must be zero or more." };
    Object.assign(item, { name, quantity, price, category: values.category || "Other" });
    Rooms.addActivity(room, user, "edit", `edited ${name}`);
    updateRoom(room);
    return { ok: true };
  }

  function removeItem(room, user, itemId) {
    const item = room.items.find(candidate => candidate.id === itemId);
    if (!item) return;
    room.items = room.items.filter(candidate => candidate.id !== itemId);
    Rooms.addActivity(room, user, "remove", `removed ${item.name}`);
    updateRoom(room);
  }

  function setPurchased(room, user, itemId, purchased) {
    const item = room.items.find(candidate => candidate.id === itemId);
    if (!item) return;
    item.purchased = purchased;
    Rooms.addActivity(room, user, "purchase", `${purchased ? "marked" : "marked"} ${item.name} ${purchased ? "as purchased" : "as unpurchased"}`);
    updateRoom(room);
  }

  function changeQuantity(room, user, itemId, delta) {
    const item = room.items.find(candidate => candidate.id === itemId);
    if (!item) return;
    item.quantity = Math.max(1, Number(item.quantity) + delta);
    updateRoom(room);
  }

  function expenseSummary(room) {
    const members = room.members || [];
    const contributions = {};
    (room.items || []).forEach(item => {
      const contributor = item.addedByName || "Unknown";
      contributions[contributor] = (contributions[contributor] || 0) + Number(item.quantity) * Number(item.price);
    });
    const cartTotal = total(room);
    const equal = members.length ? cartTotal / members.length : 0;
    return { members, contributions, cartTotal, purchasedTotal: purchasedTotal(room), equal };
  }

  window.CartShareCart = { total, purchasedTotal, addItem, editItem, removeItem, setPurchased, changeQuantity, expenseSummary };
})();
