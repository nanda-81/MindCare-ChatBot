# MindCare Chatbot — Lasha

**Lasha** is an empathetic, student-focused AI mental wellness companion designed to provide non-judgmental emotional support, practical coping strategies, and immediate crisis resources.

**Live App:** [https://mindcare-lasha-9.web.app](https://mindcare-lasha-9.web.app)

---

## Key Features

- **Empathetic Multi-Turn Support**: Powered by Google Gemini (`gemini-4-hydrogen` with automatic fallback to `gemini-3.5-flash-lite`), Lasha remembers conversation context across turns and adapts to exam stress, loneliness, burnout, procrastination, and mixed emotions.
- **24/7 Crisis Safety Protocol**:
  - Automatic distress & self-harm keyword detection highlights an immediate crisis alert banner.
  - One-click **Crisis Help** modal with free, confidential 24/7 helplines (India Tele-MANAS `14416`, Kiran `1800-599-0019`, US/Canada `988`, UK `111` / `116 123`, and `findahelpline.com`).
- **Interactive 4-4-4-4 Box Breathing**: Built-in guided breathing timer with visual pacing for instant grounding.
- **Dual-Mode Architecture (100% Free-Tier Ready)**:
  - **Live Web Mode (Firebase Spark Plan)**: Calls Gemini directly from the browser via **Firebase AI Logic** (`firebase/ai` + `GoogleAIBackend`)—zero backend server or credit card required.
  - **Local Server Mode (Node.js + Express)**: Includes an updated Express backend using `@google/genai` (`Interactions API`) for local development.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla ES Modules (`public/`) |
| **AI (Hosted)** | Firebase AI Logic (`firebase/ai` v13.4.0, Gemini Developer API free tier) |
| **AI (Local)** | `@google/genai` (`^3.2.0`) — `gemini-4-hydrogen` + `gemini-3.5-flash-lite` fallback |
| **Backend (Optional Local)** | Node.js, Express (`^4.21.0`), `dotenv`, `uuid` |
| **Hosting** | Firebase Hosting (Spark Free Plan) |

---

## Project Structure

```text
MindCare Chatbot/
├── public/
│   ├── index.html            # Main web app UI & modals
│   ├── styles.css            # Responsive calming wellness theme
│   ├── app.js                # Dual-mode chat controller, markdown renderer & breathing timer
│   ├── firebase-config.js    # Firebase Web App configuration
│   ├── img.png               # Lasha avatar
│   └── 195.jpg               # Project visual asset
├── chatbot.js                # Gemini Interactions API client, system prompt & crisis safeguard
├── index.js                  # Express server (/message, /api/health, /api/reset)
├── firebase.json             # Firebase Hosting configuration
├── .firebaserc               # Default Firebase project alias (mindcare-lasha-9)
├── .env.example              # Environment variable template
├── .gitignore                # Excludes node_modules, .env, and Firebase debug logs
└── package.json              # Dependencies and scripts
```

---

## Running Locally (Node.js + Express)

1. **Clone the repository**
   ```bash
   git clone https://github.com/nanda-81/MindCare-ChatBot.git
   cd MindCare-ChatBot
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Add your free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) to `.env`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3000
   ```
4. **Start the server**
   ```bash
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploying to Firebase Hosting (Free Spark Plan)

1. **Log in to Firebase CLI**
   ```bash
   npx -y firebase-tools@latest login
   ```
2. **Enable Firebase AI Logic** (Gemini Developer API free tier)
   ```bash
   npx -y firebase-tools@latest init ailogic --project mindcare-lasha-9
   ```
3. **Deploy**
   ```bash
   npx -y firebase-tools@latest deploy --only hosting
   ```

---

## Disclaimer

Lasha is an AI wellness companion built for student emotional support. It is **not** a licensed therapist, medical professional, or emergency service, and it does not diagnose or treat mental health conditions. If you or someone you know is in immediate danger, please contact your local emergency services or a 24/7 crisis helpline.
