(function () {
  const Storage = window.CartShareStorage;
  const Utils = window.CartShareUtils;

  function normalizeEmail(email) {
    return String(email).trim().toLowerCase();
  }

  function register(form) {
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = normalizeEmail(data.get("email"));
    const password = String(data.get("password") || "");
    if (name.length < 2) return { ok: false, message: "Please enter at least 2 characters for your name." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please enter a valid email address." };
    if (password.length < 6) return { ok: false, message: "Password must be at least 6 characters." };
    const users = Storage.read("users", []);
    if (users.some(user => normalizeEmail(user.email) === email)) return { ok: false, message: "An account with this email already exists." };
    const user = { id: Storage.uid("user"), name, email, password, createdAt: new Date().toISOString() };
    users.push(user);
    Storage.write("users", users);
    Storage.write("currentUser", user);
    return { ok: true, user };
  }

  function login(form) {
    const data = new FormData(form);
    const email = normalizeEmail(data.get("email"));
    const password = String(data.get("password") || "");
    const users = Storage.read("users", []);
    const user = users.find(candidate => normalizeEmail(candidate.email) === email && candidate.password === password);
    if (!user) return { ok: false, message: "Invalid email or password." };
    Storage.write("currentUser", user);
    if (data.get("remember")) Storage.write("preferences", { remember: true });
    return { ok: true, user };
  }

  function wirePasswordToggles() {
    document.querySelectorAll("[data-toggle-password]").forEach(button => {
      button.addEventListener("click", () => {
        const input = button.parentElement.querySelector("input");
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.innerHTML = `<i class="fa-solid ${show ? "fa-eye-slash" : "fa-eye"}"></i>`;
      });
    });
  }

  window.CartShareAuth = { register, login, wirePasswordToggles };
})();
