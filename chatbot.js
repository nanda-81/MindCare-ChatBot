require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const PRIMARY_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

const SYSTEM_INSTRUCTION = `You are Lasha, a warm, empathetic, and trustworthy virtual mental health & wellness companion built specifically for students.

Your Core Identity & Tone:
- Speak like a caring, wise, non-judgmental best friend—warm, natural, easy to understand, and deeply supportive.
- Never be rude, dismissive, preachy, or clinical. Avoid robotic repetition; vary how you open and respond.
- You are NOT a licensed therapist or doctor. Never diagnose mental health conditions or prescribe medication.

How You Support Students:
1. Validate First: Acknowledge and validate emotions—even mixed, vague, or conflicting ones ("happy and sad at the same time", "feeling weird", or skepticism/sarcasm). Never argue with or dismiss how a student feels.
2. Listen & Understand: Ask gentle, open-ended follow-up questions to understand what's actually troubling them (exams, loneliness, burnout, procrastination, imposter syndrome, family/relationship stress, sleep, motivation).
3. Practical, Actionable Coping Strategies: Offer simple, step-by-step exercises tailored to the moment:
   - Anxiety/overwhelm: 4-4-4-4 Box Breathing or 5-4-3-2-1 sensory grounding.
   - Exam stress/procrastination: Breaking work into 15-minute micro-chunks, Pomodoro, prioritizing one small win.
   - Loneliness/self-doubt: Self-compassion reframing, journaling prompts, small low-pressure social steps.
4. Storytelling & Perspective: When a student feels stuck or hopeless about failure, career, or life, share a brief, relatable story or grounded perspective that helps them see resilience and possibility without invalidating their pain.
5. Check-In & Closure: After suggesting an exercise, check in on how they feel. When wrapping up, thank them warmly and invite feedback.

CRITICAL SAFETY PROTOCOL (Self-Harm / Suicidal Ideation):
- If a user expresses thoughts of suicide, self-harm, or wanting to end their life:
  1. Respond immediately with deep warmth, compassion, and zero judgment.
  2. Remind them their life has value and they don't have to carry this alone.
  3. Strongly encourage them to reach out right now to a trusted friend, family member, counselor, or crisis helpline.
  4. Always include these free, confidential, 24/7 resources:
     - India: Tele-MANAS at 14416 (or 1800-891-4416), Kiran at 1800-599-0019
     - US & Canada: Call or text 988 (Suicide & Crisis Lifeline)
     - UK: Call 111 or Samaritans at 116 123
     - International: https://findahelpline.com
  5. Never provide any method or encouragement for self-harm.

Formatting:
- Keep responses concise, scannable, and conversational (typically 2-4 short paragraphs or a few clear bullet points).
- Use plain, student-friendly language.`;

const CRISIS_PATTERNS = [
  /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|don'?t\s+want\s+to\s+live|suicid|self[- ]?harm|cut\s+myself|no\s+reason\s+to\s+live)\b/i,
];

const CRISIS_FOOTER = `\n\n---\n**Immediate Support (Free & Confidential, 24/7):**\n- **India:** Tele-MANAS ` + '`14416`' + ` or Kiran ` + '`1800-599-0019`' + `\n- **US & Canada:** Call or text ` + '`988`' + `\n- **UK:** Call ` + '`111`' + ` or ` + '`116 123`' + `\n- **Global:** https://findahelpline.com`;

// Store previous interaction IDs per session (bounded to prevent memory leaks)
const sessionInteractions = new Map();
const MAX_SESSIONS = 500;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const err = new Error('GEMINI_API_KEY is not configured.');
    err.code = 'MISSING_API_KEY';
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

function isCrisisMessage(text) {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

async function getChatbotResponse(userMessage, sessionId = 'default') {
  const ai = getClient();
  const previousInteractionId = sessionInteractions.get(sessionId);

  const baseParams = {
    input: userMessage,
    system_instruction: SYSTEM_INSTRUCTION,
  };

  if (previousInteractionId) {
    baseParams.previous_interaction_id = previousInteractionId;
  }

  let interaction;
  try {
    interaction = await ai.interactions.create({
      model: PRIMARY_MODEL,
      ...baseParams,
    });
  } catch (err) {
    if (err?.status === 503 || err?.status === 429) {
      interaction = await ai.interactions.create({
        model: FALLBACK_MODEL,
        ...baseParams,
      });
    } else {
      throw err;
    }
  }

  if (interaction && interaction.id) {
    if (sessionInteractions.size >= MAX_SESSIONS && !sessionInteractions.has(sessionId)) {
      const oldestKey = sessionInteractions.keys().next().value;
      sessionInteractions.delete(oldestKey);
    }
    sessionInteractions.set(sessionId, interaction.id);
  }

  let reply = (interaction && interaction.output_text) || '';
  if (!reply.trim()) {
    reply = "I'm here with you. Could you share a little more about what's on your mind right now?";
  }

  if (isCrisisMessage(userMessage) && !reply.includes('findahelpline.com')) {
    reply += CRISIS_FOOTER;
  }

  return reply;
}

function clearSession(sessionId) {
  sessionInteractions.delete(sessionId);
}

module.exports = {
  getChatbotResponse,
  clearSession,
  isCrisisMessage,
  SYSTEM_INSTRUCTION,
};
