(function () {
  let channel;
  try {
    channel = "BroadcastChannel" in window ? new BroadcastChannel("cartshare-live") : null;
  } catch (error) {
    console.warn("BroadcastChannel unavailable");
  }

  function notify(key) {
    if (!channel) return;
    channel.postMessage({ source: "cartshare", key, timestamp: Date.now() });
  }

  if (channel) {
    channel.addEventListener("message", event => {
      if (!event.data || event.data.source !== "cartshare") return;
      window.dispatchEvent(new CustomEvent("cartshare:update", { detail: event.data }));
    });
  }

  window.addEventListener("storage", event => {
    if (event.key?.startsWith("cartshare_")) {
      window.dispatchEvent(new CustomEvent("cartshare:update", { detail: { key: event.key } }));
    }
  });

  window.CartShareCollaboration = { notify };
})();
