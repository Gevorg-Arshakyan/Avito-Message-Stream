const statusEl = document.getElementById("status");
const listEl = document.getElementById("messages");
const seen = new Set();

const socket = io();

socket.on("connect", () => {
  statusEl.textContent = "Status: connected";
});

socket.on("status", (payload) => {
  statusEl.textContent = `Status: ${payload.status}`;
});

socket.on("new_message", (message) => {
  if (!message?.text || seen.has(message.fingerprint)) {
    return;
  }
  seen.add(message.fingerprint);

  const item = document.createElement("li");
  item.innerHTML = `<div><b>${message.senderName}</b>: ${message.text}</div><div class="time">${message.timestamp}</div>`;
  listEl.prepend(item);
});
