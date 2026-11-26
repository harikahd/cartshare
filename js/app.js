(function () {
  const Storage = window.CartShareStorage;
  const Utils = window.CartShareUtils;

  function requireAuth() {
    const user = Storage.read("currentUser", null);
    if (!user) {
      window.location.replace("login.html");
      return null;
    }
    return user;
  }

  function getActiveRoom() {
    const code = Storage.read("activeRoomCode", null);
    const rooms = Storage.read("rooms", []);
    return rooms.find(room => room.code === code) || null;
  }

  function setActiveRoom(code) {
    Storage.write("activeRoomCode", code);
  }

  function saveRooms(rooms) {
    Storage.write("rooms", rooms);
  }

  function ensureMember(room, user) {
    if (!room.members) room.members = [];
    const existing = room.members.find(member => member.id === user.id);
    if (!existing) {
      room.members.push({ id: user.id, name: user.name, email: user.email, role: "Member", joinedAt: new Date().toISOString(), status: "Active" });
    }
  }

  function initShell(activePage) {
    const user = requireAuth();
    if (!user) return null;
    const room = getActiveRoom();
    const name = document.querySelector("[data-user-name]");
    const avatar = document.querySelector("[data-user-avatar]");
    if (name) name.textContent = user.name;
    if (avatar) avatar.textContent = Utils.initials(user.name);

    document.querySelectorAll("[data-page]").forEach(link => {
      if (link.dataset.page === activePage) link.classList.add("active");
    });
    document.querySelectorAll("[data-room-name]").forEach(element => {
      element.textContent = room ? room.name : "No active room";
    });

    const logout = document.querySelector("[data-action='logout']");
    if (logout) logout.addEventListener("click", () => {
      Storage.write("currentUser", null);
      Utils.toast("Signed out successfully");
      setTimeout(() => window.location.replace("login.html"), 300);
    });

    const menu = document.querySelector("[data-action='menu']");
    const sidebar = document.querySelector(".sidebar");
    if (menu && sidebar) menu.addEventListener("click", () => sidebar.classList.toggle("open"));

    return { user, room };
  }

  window.CartShareApp = { requireAuth, getActiveRoom, setActiveRoom, saveRooms, ensureMember, initShell };
})();
