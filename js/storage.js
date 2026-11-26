/* LocalStorage-backed data store for the entire frontend demo */
(function () {
  const PREFIX = "cartshare_";

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(PREFIX + key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      console.warn("Could not read CartShare data:", key, error);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      if (window.CartShareCollaboration) {
        window.CartShareCollaboration.notify(key);
      }
      return true;
    } catch (error) {
      console.error("Could not save CartShare data:", key, error);
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(PREFIX + key);
  }

  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function getState() {
    return {
      users: read("users", []),
      currentUser: read("currentUser", null),
      rooms: read("rooms", []),
      activeRoomCode: read("activeRoomCode", null)
    };
  }

  function saveState(state) {
    write("users", state.users);
    write("currentUser", state.currentUser);
    write("rooms", state.rooms);
    write("activeRoomCode", state.activeRoomCode);
  }

  function reset() {
    ["users", "currentUser", "rooms", "activeRoomCode", "preferences"].forEach(remove);
  }

  window.CartShareStorage = { read, write, remove, uid, getState, saveState, reset };
})();
