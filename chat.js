const historyKey = 'derrick-abaitey-ai-conversations';
const historyList = document.querySelector('#history');
const sidebar = document.querySelector('#sidebar');
const sidebarToggle = document.querySelector('#toggle-sidebar');
const welcome = document.querySelector('#welcome');
const messageList = document.querySelector('#messages');
const input = document.querySelector('#prompt');
const send = document.querySelector('#send');
const scrollArea = document.querySelector('#chat-scroll');

const examples = [
  { pattern: /funnel|drop.off|conversion|bottleneck/i, response: 'Start by writing down the counts at each stage for the same time window: visitors, leads, booked calls, attended calls, and sales. Divide each stage by the previous one.\n\nPick one stage where a change could produce more qualified sales. What counts do you have for the last 30 days?' },
  { pattern: /offer|pricing|positioning|messaging/i, response: 'Try this structure: “We help [specific buyer] achieve [specific outcome] through [your approach].” Then add what the buyer actually receives and one example that supports the promise.\n\nWho is your buyer, and what problem do they want solved first?' },
  { pattern: /vsl|video|webinar/i, response: 'Here’s a starting outline:\n\n1. Name the buyer and the problem in their own language.\n2. Show one example of how your approach works.\n3. Explain what the buyer gets and answer their most likely objection.\n4. Give them one next step.\n\nWhat do you sell, and what action should a viewer take after watching?' },
  { pattern: /follow.up|sales call|objection/i, response: 'Send a short recap of the goal they shared, the decision still open, and the next step you agreed on. If they raised an objection, answer it directly using an example or detail relevant to their situation.\n\nWhat was the buyer’s main hesitation on the last call?' },
];

let conversations = readHistory();
let current = null;

function readHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(historyKey));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(historyKey, JSON.stringify(conversations));
  } catch {
    // The current session still works when browser storage is unavailable.
  }
}

function renderHistory() {
  const buttons = conversations.map((chat) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = chat.messages[0].text;
    button.setAttribute('aria-current', chat === current ? 'true' : 'false');
    button.addEventListener('click', () => openChat(chat));
    return button;
  });
  historyList.replaceChildren(...buttons);
}

function appendMessage(message) {
  const article = document.createElement('article');
  article.className = `message ${message.role}`;
  const author = document.createElement('h2');
  author.textContent = message.role === 'user' ? 'You' : 'Derrick Abaitey AI';
  const body = document.createElement('p');
  body.textContent = message.text;
  article.append(author, body);
  messageList.append(article);
}

function setSidebar(open) {
  sidebar.classList.toggle('open', open);
  sidebarToggle.setAttribute('aria-expanded', String(open));
  sidebarToggle.setAttribute('aria-label', open ? 'Close conversations' : 'Open conversations');
}

function resizeInput() {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 150)}px`;
  send.disabled = !input.value.trim();
}

function openChat(chat) {
  current = chat;
  welcome.hidden = Boolean(chat);
  messageList.replaceChildren();
  current?.messages.forEach(appendMessage);
  input.value = '';
  resizeInput();
  renderHistory();
  setSidebar(false);
  scrollArea.scrollTop = scrollArea.scrollHeight;
  input.focus();
}

function submitPrompt(text) {
  if (!text) return;
  if (!current) {
    current = { messages: [] };
    conversations.unshift(current);
    welcome.hidden = true;
  }
  const reply = examples.find(({ pattern }) => pattern.test(text))?.response
    ?? 'Start with your goal, what you’ve tried, and one number that shows how it’s going. Which part would you like to work on first: your offer, funnel, sales video, or follow-up?';
  const exchange = [{ role: 'user', text }, { role: 'assistant', text: reply }];
  current.messages.push(...exchange);
  exchange.forEach(appendMessage);
  saveHistory();
  renderHistory();
  input.value = '';
  resizeInput();
  scrollArea.scrollTop = scrollArea.scrollHeight;
  input.focus();
}

document.querySelector('#composer').addEventListener('submit', (event) => {
  event.preventDefault();
  submitPrompt(input.value.trim());
});
input.addEventListener('input', resizeInput);
input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    submitPrompt(input.value.trim());
  }
});
sidebarToggle.addEventListener('click', () => setSidebar(!sidebar.classList.contains('open')));
sidebar.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sidebar.classList.contains('open')) {
    setSidebar(false);
    sidebarToggle.focus();
  }
});
document.querySelector('#new-chat').addEventListener('click', () => openChat(null));
document.querySelectorAll('.suggestions button').forEach((button) => {
  button.addEventListener('click', () => submitPrompt(button.textContent));
});
renderHistory();
