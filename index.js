require('dotenv').config();
const express = require('express');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { getChatbotResponse, clearSession } = require('./chatbot');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'MindCare Chatbot (Lasha)',
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
    ),
  });
});

app.post('/message', async (req, res) => {
  const rawMessage = req.body?.message;
  const userMessage = typeof rawMessage === 'string' ? rawMessage.trim() : '';
  const sessionId = typeof req.body?.sessionId === 'string' && req.body.sessionId.trim()
    ? req.body.sessionId.trim()
    : uuidv4();

  if (!userMessage) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  if (userMessage.length > 4000) {
    return res.status(400).json({ error: 'Message is too long. Please keep it under 4,000 characters.' });
  }

  try {
    const reply = await getChatbotResponse(userMessage, sessionId);
    return res.status(200).json({
      fulfillmentText: reply,
      sessionId,
    });
  } catch (error) {
    console.error('Error processing message:', error?.message || error);

    if (error?.code === 'MISSING_API_KEY') {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const status = error?.status || 500;
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: 'Lasha is having trouble connecting right now. Please try again in a moment.',
    });
  }
});

app.post('/api/reset', (req, res) => {
  const sessionId = req.body?.sessionId;
  if (typeof sessionId === 'string' && sessionId.trim()) {
    clearSession(sessionId.trim());
  }
  res.status(200).json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`MindCare Chatbot (Lasha) running at http://localhost:${PORT}`);
});
