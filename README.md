# MindCare Chatbot (Lasha)

An empathetic, student-focused AI mental wellness companion powered by **Google Gemini** (`gemini-4-hydrogen`) and **Firebase Hosting + Firebase AI Logic** (100% free-tier compatible on Firebase Spark plan).

## Features
- **Empathetic Multi-Turn Conversations**: Contextual, non-judgmental support for exam stress, loneliness, burnout, procrastination, and mixed emotions.
- **24/7 Crisis Safety Protocol**: Automatic distress detection + one-click Crisis Helplines modal (India Tele-MANAS `14416`, Kiran `1800-599-0019`, US/Canada `988`, UK `111`/`116 123`, `findahelpline.com`).
- **Interactive Box Breathing**: Built-in 4-4-4-4 guided breathing timer for immediate calm.
- **Zero-Cost Hosting Ready**: Runs directly on **Firebase Hosting (Spark plan)** via **Firebase AI Logic (Gemini Developer API free tier)**, with an optional local Node.js/Express server (`index.js`).

## Local Development (Node.js + Express)
1. Copy `.env.example` to `.env` and add a valid `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey).
2. Install dependencies and start:
   ```bash
   npm install
   npm start
   ```
3. Open `http://localhost:3000`.

## Free Live Hosting (Firebase Spark Plan)
1. Log in to Firebase CLI:
   ```bash
   npx -y firebase-tools@latest login
   ```
2. Select or create your project and enable **Firebase AI Logic** (Gemini Developer API):
   ```bash
   npx -y firebase-tools@latest use mindcare-chatbot
   npx -y firebase-tools@latest init ailogic
   ```
3. Add your Firebase Web App config to `public/firebase-config.js`.
4. Deploy to Firebase Hosting:
   ```bash
   npx -y firebase-tools@latest deploy --only hosting
   ```
