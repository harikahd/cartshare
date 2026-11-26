(function () {
  const Storage = window.CartShareStorage;
  const Utils = window.CartShareUtils;
  const App = window.CartShareApp;
  const Rooms = window.CartShareRooms;
  const Cart = window.CartShareCart;
  const Activity = window.CartShareActivity;

  const context = App.initShell("dashboard");
  if (!context) return;
  let mode = "create";

  const modal = document.getElementById("roomModal");
  const nameField = document.getElementById("roomNameField");
  const codeField = document.getElementById("roomCodeField");

  function openModal(nextMode) {
    mode = nextMode;
    document.getElementById("roomModalTitle").textContent = mode === "create" ? "Create a room" : "Join a room";
    document.getElementById("roomModalEyebrow").textContent = mode === "create" ? "Start shopping together" : "Enter a shared code";
    document.getElementById("roomModalSubmit").textContent = mode === "create" ? "Create room" : "Join room";
    nameField.hidden = mode !== "create";
    codeField.hidden = mode !== "join";
    document.getElementById("roomError").classList.remove("visible");
    modal.showModal();
  }

  ["createRoomButton", "createRoomEmpty"].forEach(id => document.getElementById(id)?.addEventListener("click", () => openModal("create")));
  document.getElementById("joinRoomButton")?.addEventListener("click", () => openModal("join"));
  document.querySelectorAll("[data-close-modal]").forEach(button => button.addEventListener("click", () => modal.close()));

  document.getElementById("roomForm").addEventListener("submit", event => {
    event.preventDefault();
    const user = App.requireAuth();
    const result = mode === "create"
      ? Rooms.createRoom(document.getElementById("roomName").value, user)
      : Rooms.joinRoom(document.getElementById("roomCode").value, user);
    if (!result.ok) {
      const error = document.getElementById("roomError");
      error.textContent = result.message;
      error.classList.add("visible");
      return;
    }
    modal.close();
    Utils.toast(mode === "create" ? `Room created: ${result.room.code}` : "Joined room successfully");
    render();
  });

  function render() {
    const room = App.getActiveRoom();
    document.getElementById("welcomeHeading").textContent = `Welcome back, ${context.user.name.split(" ")[0]}`;
    document.querySelectorAll("[data-room-name]").forEach(element => element.textContent = room ? room.name : "No active room");
    document.getElementById("noRoomState").hidden = Boolean(room);
    document.getElementById("dashboardContent").hidden = !room;
    if (!room) return;

    const cartTotal = Cart.total(room);
    const purchased = (room.items || []).filter(item => item.purchased).length;
    document.getElementById("metricItems").textContent = (room.items || []).reduce((sum, item) => sum + Number(item.quantity), 0);
    document.getElementById("metricValue").textContent = Utils.formatMoney(cartTotal);
    document.getElementById("metricMembers").textContent = room.members?.length || 0;
    document.getElementById("metricPurchased").textContent = purchased;
    document.getElementById("thresholdCurrent").textContent = Utils.formatMoney(cartTotal);
    document.getElementById("thresholdTarget").textContent = Utils.formatMoney(room.threshold);
    const percent = room.threshold > 0 ? Math.min(100, cartTotal / room.threshold * 100) : 100;
    document.getElementById("thresholdProgress").style.width = percent + "%";
    const remaining = room.threshold - cartTotal;
    const message = document.getElementById("thresholdMessage");
    if (remaining <= 0) {
      message.textContent = "Free delivery unlocked!";
      message.classList.add("success");
      document.getElementById("thresholdBadge").textContent = "Unlocked";
    } else {
      message.textContent = `Add ${Utils.formatMoney(remaining)} more to unlock free delivery.`;
      message.classList.remove("success");
      document.getElementById("thresholdBadge").textContent = "In progress";
    }
    Activity.render(document.getElementById("recentActivity"), room.activities, 6);
    document.getElementById("activeRoomName").textContent = room.name;
    document.getElementById("activeRoomCode").textContent = room.code;
    const stack = document.getElementById("memberStack");
    const members = room.members || [];
    stack.innerHTML = members.slice(0, 5).map(member => `<div class="member-avatar" title="${Utils.escapeHTML(member.name)}">${Utils.initials(member.name)}</div>`).join("") + (members.length > 5 ? `<div class="member-avatar member-more">+${members.length - 5}</div>` : "");
  }

  document.getElementById("quickAddForm").addEventListener("submit", event => {
    event.preventEvent?.();
    event.preventDefault();
    const room = App.getActiveRoom();
    if (!room) return;
    const data = new FormData(event.currentTarget);
    const result = Cart.addItem(room, context.user, { name: data.get("name"), quantity: data.get("quantity"), price: data.get("price"), category: "Groceries" });
    if (!result.ok) { Utils.toast(result.message, "info"); return; }
    event.currentTarget.reset();
    event.currentTarget.elements.quantity.value = 1;
    Utils.toast("Item added to the shared cart");
    render();
  });

  document.getElementById("copyCodeButton").addEventListener("click", async () => {
    const room = App.getActiveRoom();
    if (!room) return;
    await Utils.copyText(room.code);
    Utils.toast("Room code copied");
  });
  document.getElementById("openRoomButton").addEventListener("click", () => window.location.href = "room.html");

  window.addEventListener("cartshare:update", render);
  render();
})();
