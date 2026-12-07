import { firebaseConfig, isFirebaseConfigured } from './firebase-config.js';

const SYSTEM_INSTRUCTION = `You are Lasha, a warm, empathetic, and trustworthy virtual mental health & wellness companion built specifically for students.

Your Core Identity & Tone:
- Speak like a caring, wise, non-judgmental best friend—warm, natural, easy to understand, and deeply supportive.
- Never be rude, dismissive, preachy, or clinical. Avoid robotic repetition; vary how you open and respond.
- You are NOT a licensed therapist or doctor. Never diagnose mental health conditions or prescribe medication.

How You Support Students:
1. Validate First: Acknowledge and validate emotions—even mixed, vague, or conflicting ones.
2. Listen & Understand: Ask gentle, open-ended follow-up questions to understand what's troubling them.
3. Practical Coping Strategies: Offer simple, step-by-step exercises (4-4-4-4 Box Breathing, 5-4-3-2-1 grounding, 15-minute study micro-chunks, journaling).
4. Storytelling & Perspective: When a student feels stuck or hopeless about failure or life, share a brief, relatable story or grounded perspective that sparks resilience without invalidating their pain.
5. Check-In & Closure: Ask how they feel after trying a suggestion, and thank them warmly when wrapping up.

CRITICAL SAFETY PROTOCOL (Self-Harm / Suicidal Ideation):
- If a user expresses thoughts of suicide, self-harm, or wanting to end their life:
  1. Respond immediately with deep warmth, compassion, and zero judgment.
  2. Remind them their life has value and they are not alone.
  3. Strongly encourage reaching out right now to a trusted person, counselor, or crisis helpline:
     - India: Tele-MANAS 14416 (or 1800-891-4416), Kiran 1800-599-0019
     - US & Canada: Call or text 988
     - UK: Call 111 or 116 123
     - International: https://findahelpline.com
  4. Never provide any method or encouragement for self-harm.

Keep responses concise, warm, and easy to read (2-4 short paragraphs or bullet points).`;

const CRISIS_REGEX = /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|don'?t\s+want\s+to\s+live|suicid|self[- ]?harm|cut\s+myself|no\s+reason\s+to\s+live)\b/i;

const WELCOME_MESSAGE = "Hi, I'm **Lasha** — your student wellness companion. Whether you're stressed about exams, feeling lonely, overwhelmed, or just want someone to talk to without judgment, I'm here to listen.\n\nHow are you feeling today?";

const messagesEl = document.getElementById('chatMessages');
const inputEl = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const newChatBtn = document.getElementById('newChatBtn');
const crisisBanner = document.getElementById('crisisBanner');
const crisisModal = document.getElementById('crisisModal');
const breathModal = document.getElementById('breathModal');
const breathCircle = document.getElementById('breathCircle');
const breathToggleBtn = document.getElementById('breathToggleBtn');

let sessionId = sessionStorage.getItem('mindcare_session_id') || crypto.randomUUID();
sessionStorage.setItem('mindcare_session_id', sessionId);

let firebaseAI = null;
let firebaseChat = null;
let firebaseModules = null;
let isSending = false;
let breathTimer = null;

// Initialize Firebase AI Logic if configured
async function initFirebaseAI(modelName = 'gemini-4-hydrogen') {
  if (!isFirebaseConfigured()) return null;
  try {
    if (!firebaseModules) {
      const appMod = await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js');
      const aiMod = await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-ai.js');
      const app = appMod.initializeApp(firebaseConfig);
      firebaseAI = aiMod.getAI(app, { backend: new aiMod.GoogleAIBackend() });
      firebaseModules = aiMod;
    }
    const model = firebaseModules.getGenerativeModel(firebaseAI, {
      model: modelName,
      systemInstruction: SYSTEM_INSTRUCTION,
    });
    return model.startChat();
  } catch (err) {
    console.warn('Firebase AI Logic initialization failed, falling back to /message:', err);
    return null;
  }
}

const aiReadyPromise = initFirebaseAI().then((chat) => {
  firebaseChat = chat;
});

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMarkdown(raw) {
  const escaped = escapeHtml(raw);
  const lines = escaped.split('\n');
  let html = '';
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();
    const listMatch = trimmed.match(/^[-*]\s+(.*)$/);
    if (listMatch) {
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      html += `<li>${formatInline(listMatch[1])}</li>`;
    } else {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      if (trimmed === '---') {
        html += '<hr style="border:none;border-top:1px solid var(--border);margin:8px 0;">';
      } else if (trimmed) {
        html += `<p>${formatInline(trimmed)}</p>`;
      }
    }
  }
  if (inList) html += '</ul>';
  return html || `<p>${escaped}</p>`;
}

function formatInline(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
}

function appendMessage(role, text, showFeedback = false) {
  const row = document.createElement('div');
  row.className = `message-row ${role}`;

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = role === 'bot' ? renderMarkdown(text) : `<p>${escapeHtml(text)}</p>`;
  row.appendChild(bubble);

  const meta = document.createElement('div');
  meta.className = 'message-meta';
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  meta.innerHTML = `<span>${role === 'bot' ? 'Lasha' : 'You'} • ${time}</span>`;

  if (showFeedback && role === 'bot') {
    const up = document.createElement('button');
    up.className = 'feedback-btn';
    up.type = 'button';
    up.title = 'Helpful';
    up.textContent = '👍';
    const down = document.createElement('button');
    down.className = 'feedback-btn';
    down.type = 'button';
    down.title = 'Needs improvement';
    down.textContent = '👎';

    up.onclick = () => { up.classList.add('active'); down.classList.remove('active'); };
    down.onclick = () => { down.classList.add('active'); up.classList.remove('active'); };
    meta.appendChild(up);
    meta.appendChild(down);
  }

  row.appendChild(meta);
  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return row;
}

function showTypingIndicator() {
  const row = document.createElement('div');
  row.className = 'message-row bot';
  row.innerHTML = `<div class="bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>`;
  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return row;
}

async function sendMessage(overrideText) {
  const text = (typeof overrideText === 'string' ? overrideText : inputEl.value).trim();
  if (!text || isSending) return;

  if (CRISIS_REGEX.test(text)) {
    crisisBanner.classList.add('visible');
  }

  isSending = true;
  sendBtn.disabled = true;
  if (typeof overrideText !== 'string') {
    inputEl.value = '';
    inputEl.style.height = 'auto';
  }

  appendMessage('user', text);
  const typingRow = showTypingIndicator();

  try {
    await aiReadyPromise;
    let reply = '';

    if (firebaseChat) {
      try {
        const result = await firebaseChat.sendMessage(text);
        reply = result.response.text();
      } catch (aiErr) {
        // Fallback to gemini-3.5-flash-lite if primary model is temporarily overloaded
        const fallbackChat = await initFirebaseAI('gemini-3.5-flash-lite');
        if (!fallbackChat) throw aiErr;
        firebaseChat = fallbackChat;
        const result = await firebaseChat.sendMessage(text);
        reply = result.response.text();
      }
    } else {
      const res = await fetch('/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server error');
      }
      if (data.sessionId) {
        sessionId = data.sessionId;
        sessionStorage.setItem('mindcare_session_id', sessionId);
      }
      reply = data.fulfillmentText;
    }

    typingRow.remove();
    appendMessage('bot', reply || "I'm here with you. Could you tell me a bit more?", true);
  } catch (err) {
    typingRow.remove();
    appendMessage(
      'bot',
      `I couldn't connect right now (${escapeHtml(err.message)}). Please try again in a moment, or use the **Crisis Support** or **Breathing** tools above if you need immediate calm.`,
      false
    );
  } finally {
    isSending = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }
}

async function resetConversation() {
  messagesEl.innerHTML = '';
  crisisBanner.classList.remove('visible');
  if (isFirebaseConfigured()) {
    await initFirebaseAI().then((chat) => { firebaseChat = chat; });
  } else {
    fetch('/api/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    }).catch(() => {});
  }
  sessionId = crypto.randomUUID();
  sessionStorage.setItem('mindcare_session_id', sessionId);
  appendMessage('bot', WELCOME_MESSAGE, false);
}

// Breathing exercise controller (4-4-4-4 Box Breathing)
function stopBreathing() {
  if (breathTimer) {
    clearInterval(breathTimer);
    breathTimer = null;
  }
  breathCircle.classList.remove('expand');
  breathCircle.textContent = 'Ready';
  breathToggleBtn.textContent = 'Start 1-Min Exercise';
}

function toggleBreathing() {
  if (breathTimer) {
    stopBreathing();
    return;
  }
  const phases = [
    { label: 'Inhale (4s)', expand: true },
    { label: 'Hold (4s)', expand: true },
    { label: 'Exhale (4s)', expand: false },
    { label: 'Hold (4s)', expand: false },
  ];
  let idx = 0;
  const runPhase = () => {
    const p = phases[idx % phases.length];
    breathCircle.textContent = p.label;
    breathCircle.classList.toggle('expand', p.expand);
    idx++;
  };
  runPhase();
  breathTimer = setInterval(runPhase, 4000);
  breathToggleBtn.textContent = 'Stop Exercise';
}

// Event listeners
sendBtn.addEventListener('click', () => sendMessage());
newChatBtn.addEventListener('click', resetConversation);

inputEl.addEventListener('input', () => {
  inputEl.style.height = 'auto';
  inputEl.style.height = `${Math.min(inputEl.scrollHeight, 130)}px`;
});

inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => sendMessage(chip.dataset.prompt));
});

document.getElementById('openCrisisBtn').addEventListener('click', () => crisisModal.classList.add('open'));
document.getElementById('bannerCrisisBtn').addEventListener('click', () => crisisModal.classList.add('open'));
document.getElementById('closeCrisisBtn').addEventListener('click', () => crisisModal.classList.remove('open'));

document.getElementById('openBreathBtn').addEventListener('click', () => breathModal.classList.add('open'));
document.getElementById('closeBreathBtn').addEventListener('click', () => {
  stopBreathing();
  breathModal.classList.remove('open');
});
breathToggleBtn.addEventListener('click', toggleBreathing);

[crisisModal, breathModal].forEach((modal) => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      stopBreathing();
      modal.classList.remove('open');
    }
  });
});

// Initial welcome message
appendMessage('bot', WELCOME_MESSAGE, false);
