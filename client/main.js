const users = [
  {
    id: "maya",
    name: "Maya Chen",
    initials: "MC",
    online: true,
    colors: ["#ece3fc", "#613ba4"],
    messages: [
      {
        text: "Hey! Do you still want to check out the new bookshop this weekend?",
        time: "10:38 AM",
      },
      {
        text: "Definitely. How does Saturday afternoon sound?",
        time: "10:40 AM",
        sent: true,
      },
      { text: "Sounds good! See you at 2?", time: "10:42 AM" },
    ],
  },
  {
    id: "noah",
    name: "Noah Williams",
    initials: "NW",
    online: true,
    colors: ["#dbefec", "#1f695c"],
    messages: [
      {
        text: "Did you get a chance to listen to that album?",
        time: "9:16 AM",
      },
      { text: "Just sent you my favorite track.", time: "9:18 AM" },
    ],
  },
  {
    id: "sofia",
    name: "Sofia Patel",
    initials: "SP",
    online: false,
    colors: ["#fbe5e9", "#953e62"],
    messages: [
      {
        text: "Can you send me the notes from our meeting?",
        time: "9:02 AM",
        sent: true,
      },
      { text: "Of course, I’ll send them this afternoon.", time: "9:05 AM" },
    ],
  },
  {
    id: "liam",
    name: "Liam Rivera",
    initials: "LR",
    online: false,
    colors: ["#f9ecd5", "#855522"],
    messages: [
      { text: "I found a great trail for our next hike.", time: "8:51 AM" },
    ],
  },
  {
    id: "ava",
    name: "Ava Brooks",
    initials: "AB",
    online: true,
    colors: ["#e5edfc", "#35548c"],
    messages: [{ text: "Happy to help with the playlist!", time: "8:15 AM" }],
  },
];

const messenger = document.querySelector(".messenger");
const search = document.querySelector("#user-search");
const userList = document.querySelector("#user-list");
const noUsers = document.querySelector("#no-users");
const chatAvatar = document.querySelector("#chat-avatar");
const chatName = document.querySelector("#chat-name");
const chatStatus = document.querySelector("#chat-status");
const chatScroll = document.querySelector("#chat-scroll");
const chatDate = document.querySelector("#chat-date");
const messageList = document.querySelector("#message-list");
const composer = document.querySelector("#composer");
const input = document.querySelector("#message-input");
const sendButton = document.querySelector("#send-button");
const sendStatus = document.querySelector("#send-status");
const backButton = document.querySelector("#back-button");
const connectDialog = document.querySelector("#connect-dialog");
const connectForm = document.querySelector("#connect-form");
const signupButton = document.querySelector("#signup-button");
const signupStatus = document.querySelector("#signup-status");

const timeFormat = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
});
const dateFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
});
const userButtons = new Map();
const drafts = new Map();
let activeUser = users[0];

connectDialog.addEventListener("cancel", (event) => event.preventDefault());

function createElement(tag, className, text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function setAvatar(avatar, user) {
  avatar.textContent = user.initials;
  avatar.style.setProperty("--avatar-background", user.colors[0]);
  avatar.style.setProperty("--avatar-color", user.colors[1]);
}

function updatePreview(user) {
  const { preview, time } = userButtons.get(user.id);
  const message = user.messages.at(-1);
  preview.textContent = message.sent ? `You: ${message.text}` : message.text;
  time.textContent = message.time;
}

function addUser(user) {
  const item = document.createElement("li");
  const button = createElement("button", "user-button");
  button.type = "button";
  button.setAttribute("aria-controls", "message-list");

  const avatar = createElement("span", "avatar");
  avatar.setAttribute("aria-hidden", "true");
  setAvatar(avatar, user);

  const details = document.createElement("span");
  const name = createElement("span", "user-name", user.name);
  const preview = createElement("span", "preview");
  const time = createElement("span", "preview-time");
  details.append(name, preview);
  button.append(avatar, details, time);
  item.append(button);
  userList.append(item);

  userButtons.set(user.id, { item, button, preview, time });
  updatePreview(user);
  button.addEventListener("click", () => {
    selectUser(user);
    messenger.classList.add("chat-open");
    if (getComputedStyle(backButton).display !== "none") backButton.focus();
    chatScroll.scrollTop = chatScroll.scrollHeight;
  });
}

function appendMessage(message) {
  const item = createElement("li", message.sent ? "message sent" : "message");
  const sender = createElement(
    "span",
    "visually-hidden",
    message.sent ? "You" : activeUser.name,
  );
  const body = createElement("p", "message-body", message.text);
  const time = createElement("span", "message-time", message.time);
  item.append(sender, body, time);
  messageList.append(item);
}

function selectUser(user) {
  drafts.set(activeUser.id, input.value);
  userButtons.get(activeUser.id).button.removeAttribute("aria-current");
  activeUser = user;
  userButtons.get(user.id).button.setAttribute("aria-current", "true");
  setAvatar(chatAvatar, user);
  chatName.textContent = user.name;
  chatStatus.textContent = user.online ? "Online" : "Offline";
  chatStatus.classList.toggle("is-online", user.online);
  messageList.replaceChildren();
  user.messages.forEach(appendMessage);
  input.value = drafts.get(user.id) ?? "";
  sendButton.disabled = !input.value.trim();
  sendStatus.textContent = "";
}

search.addEventListener("input", () => {
  const query = search.value.trim().toLowerCase();
  let hasMatches = false;
  for (const user of users) {
    const matches = user.name.toLowerCase().includes(query);
    userButtons.get(user.id).item.hidden = !matches;
    hasMatches ||= matches;
  }
  noUsers.hidden = hasMatches;
});

backButton.addEventListener("click", () => {
  messenger.classList.remove("chat-open");
  userButtons.get(activeUser.id).button.focus();
});

input.addEventListener("input", () => {
  sendButton.disabled = !input.value.trim();
  sendStatus.textContent = "";
});

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  const message = { text, time: timeFormat.format(new Date()), sent: true };
  activeUser.messages.push(message);
  appendMessage(message);
  updatePreview(activeUser);
  input.value = "";
  input.focus();
  sendButton.disabled = true;
  chatScroll.scrollTop = chatScroll.scrollHeight;
  sendStatus.textContent = "Message added to the conversation.";
});

chatDate.textContent = `Today, ${dateFormat.format(new Date())}`;
users.forEach(addUser);
selectUser(activeUser);
chatScroll.scrollTop = chatScroll.scrollHeight;
connectDialog.showModal();

const socketUrl = new URL("ws://localhost:3000");
// The current server requires a username before signup details are available.
// socketUrl.searchParams.set("username", "signup");
const socket = new WebSocket(socketUrl);

socket.addEventListener("open", () => {
  signupButton.disabled = false;
  signupStatus.textContent = "Connected to server.";
});

function showDisconnected() {
  signupButton.disabled = true;
  signupStatus.textContent = "WebSocket disconnected. Reload to try again.";
}

socket.addEventListener("error", showDisconnected);
socket.addEventListener("close", showDisconnected);

socket.addEventListener("message", (event) => {
  let data = event.data;
  try {
    data = JSON.parse(event.data);
  } catch {
    // Keep plain-text and binary responses visible while debugging.
  }
  console.log("[WEBSOCKET] Message received:", data);
});

connectForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (socket.readyState !== WebSocket.OPEN) return;

  const formData = new FormData(connectForm);
  const name = formData.get("name").trim();
  if (!name) return;

  socket.send(JSON.stringify({
    type: "auth.signup",
    payload: {
      name,
      email: formData.get("email").trim(),
      password: formData.get("password"),
    },
  }));
  connectForm.elements.password.value = "";
  signupStatus.textContent = "Signup request sent.";
});
