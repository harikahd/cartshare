(function () {
  const Storage = window.CartShareStorage;
  const Utils = window.CartShareUtils;
  const App = window.CartShareApp;

  function addActivity(room, user, type, action) {
    if (!room.activities) room.activities = [];
    room.activities.unshift({ id: Storage.uid("activity"), userId: user.id, userName: user.name, type, action, timestamp: new Date().toISOString() });
  }

  function createRoom(name, user) {
    name = String(name || "").trim();
    if (name.length < 2) return { ok: false, message: "Room name must be at least 2 characters." };
    const rooms = Storage.read("rooms", []);
    let code;
    do { code = Utils.generateRoomCode(); } while (rooms.some(room => room.code === code));
    const room = {
      id: Storage.uid("room"), name, code, ownerId: user.id,
      threshold: 1000, createdAt: new Date().toISOString(), members: [
        { id: user.id, name: user.name, email: user.email, role: "Owner", joinedAt: new Date().toISOString(), status: "Active" }
      ],
      items: [], activities: []
    };
    addActivity(room, user, "join", "created this room");
    rooms.push(room);
    Storage.write("rooms", rooms);
    Storage.write("activeRoomCode", code);
    return { ok: true, room };
  }

  function joinRoom(code, user) {
    code = String(code || "").trim().toUpperCase();
    if (!code) return { ok: false, message: "Enter a room code." };
    const rooms = Storage.read("rooms", []);
    const room = rooms.find(candidate => candidate.code === code);
    if (!room) return { ok: false, message: "We couldn't find a room with that code." };
    if (!room.members) room.members = [];
    if (!room.members.some(member => member.id === user.id)) {
      room.members.push({ id: user.id, name: user.name, email: user.email, role: "Member", joinedAt: new Date().toISOString(), status: "Active" });
      addActivity(room, user, "join", "joined the room");
    }
    Storage.write("rooms", rooms);
    Storage.write("activeRoomCode", code);
    return { ok: true, room };
  }

  function leaveRoom(room, user) {
    const rooms = Storage.read("rooms", []);
    const target = rooms.find(candidate => candidate.code === room.code);
    if (!target) return;
    if (target.ownerId === user.id) {
      if (target.members.length > 1) {
        const nextOwner = target.members.find(member => member.id !== user.id);
        target.ownerId = nextOwner.id;
        nextOwner.role = "Owner";
      } else {
        rooms.splice(rooms.findIndex(candidate => candidate.code === room.code), 1);
      }
    }
    if (target.members) target.members = target.members.filter(member => member.id !== user.id);
    addActivity(target, user, "leave", "left the room");
    Storage.write("rooms", rooms);
    const remaining = rooms.filter(candidate => candidate.members?.some(member => member.id === user.id));
    Storage.write("activeRoomCode", remaining[0]?.code || null);
  }

  window.CartShareRooms = { createRoom, joinRoom, leaveRoom, addActivity };
})();
