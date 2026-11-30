# JanVoice (जनवॉइस / జన్‌వాయిస్)

**Citizen Voice Feedback System for Public Infrastructure Projects in India**

JanVoice is an AI-powered voice monitoring and grievance redressal web application for government infrastructure works (roads, piped drinking water, drainage, sanitation). After a public project is completed, an automated AI agent calls nearby residents in **Hindi (हिंदी)**, **English**, or **Telugu (తెలుగు)**, asks structured verification questions, analyzes citizen answers in real time (sentiment, 1-5 score, grievance type), and displays live evidence-based metrics to government officials.

---

## 🚀 Quick Start (One Command Starts Everything)

### 1. Install & Run (Local Node.js)
Run the single command from the project root:

```bash
npm start
```
*(or `npm run dev`)*

This starts both:
- **Backend API Server & SQLite DB**: `http://localhost:5000`
- **React Frontend**: `http://localhost:5173`

Open [http://localhost:5173](http://localhost:5173) in any browser (Chrome, Edge, Firefox, or Safari).

### 2. Run with Docker (Single Command)
Build and run the entire full-stack app (React + Express + SQLite) in an isolated container:

```bash
docker compose up --build
```

*(or using standard Docker CLI:)*
```bash
docker build -t janvoice .
docker run -p 5000:5000 janvoice
```

Open [http://localhost:5000](http://localhost:5000) to view the complete running application.
Database files are automatically persisted using the `janvoice-db-data` volume.

---

## 🏛️ Features & Architecture

### 1. Browser Voice Call Simulator (`/survey`)
- **Incoming Call Screen**: Displays verified government department, official disclaimer ("Government never asks for OTP, PIN, bank details, or money"), and Accept / Opt Out buttons.
- **Privacy & Anonymity**: No citizen phone numbers or personal names stored. Citizens are assigned anonymous IDs like `Resident #1042`. Only text transcripts and computed scores are stored.
- **Multilingual Dialogue**:
  - Full voice output via browser Text-to-Speech (`SpeechSynthesis`) in Hindi (`hi-IN`), Telugu (`te-IN`), or Indian English (`en-IN`).
  - Voice recognition input (`SpeechRecognition` / `webkitSpeechRecognition`), text typing, or 1-tap quick replies (Yes, Somewhat, No, 1-5 ratings).
  - Automatically hides microphone button if browser doesn't support Web Speech API, with no errors.
- **Adaptive Conversation Flow**:
  - AI introduces itself and asks permission. Citizen saying *"No"* or *"Stop"* at any point cleanly terminates the call and saves it as opted out.
  - 5 structured infrastructure questions.
  - Negative responses automatically trigger one follow-up: *"Can you tell me what exactly the problem is?"*
  - Unclear or silent responses trigger a repeat; if still unresponsive, the call gracefully ends and is saved as a partial survey.
  - Conclusion provides a clear summary of what the AI understood and confirmation that feedback was submitted to the department.

### 2. Dual-Engine Analysis (AI + Offline Multilingual Keywords)
- **AI-Based Analysis**: If an API key is provided in `settings.json` (`GEMINI_API_KEY`), JanVoice uses Gemini Flash to classify sentiment, compute a 1-5 score, categorize grievances, and extract issue summaries.
- **Offline Keyword Fallback**: If no key is set or the network is unavailable, JanVoice seamlessly uses a comprehensive multilingual dictionary supporting:
  - English, Devanagari Hindi, Romanized Hindi (Hinglish like *"bahut kharab"*, *"gaddhe"*, *"paani nahi aa raha"*), Telugu script, and Romanized Telugu (*"baagundi"*, *"baaledu"*, *"gunthalu"*).
  - Categorizes complaints into: `poor quality`, `delay`, `potholes`, `leakage`, `waterlogging`, `no water supply`, `officials unresponsive`, or `other`.

### 3. Officials Portal & Dashboards
- **Dashboard (`/dashboard`)**:
  - Headline numbers: Citizens Contacted, Survey Completion Rate, Overall Satisfaction (1-5), Active Complaints.
  - **Needs Attention** alert: Projects scoring under 3.0 out of 5 highlighted in red for urgent field inspection.
  - Interactive project score comparison chart.
- **Projects (`/projects`)**:
  - Filter by category (roads, water, drainage, sanitation) and state (Telangana, Uttar Pradesh, Bihar, etc.).
- **Project Detail (`/projects/:id`)**:
  - Deep-dive into resident feedback transcripts, top complaints breakdown, and direct grievance management.
- **Citizen Feedback (`/feedback`)**:
  - Filterable grievances table across all projects.
  - Instant **"Mark as resolved"** / **"Reopen"** action with live database updates.
- **Impact & Analytics (`/impact`)** - All 10 Data Science Metrics:
  1. **Call Answer Rate** (Accepted ÷ Made) as a Stat Card
  2. **Survey Completion Rate** as a Stat Card
  3. **Citizen Drop-off by Question** as a Funnel Chart
  4. **Satisfaction per Project** as a Bar Chart (red for &lt; 3.0)
  5. **Satisfaction Over Time** as a Line Chart (monthly trend)
  6. **Sentiment Split** as a Donut Chart (Positive, Neutral, Negative %)
  7. **Top Grievance Categories** as a Horizontal Bar Chart
  8. **Satisfaction by Language** as a Grouped Bar Chart (verifies Hindi and Telugu users are treated fairly)
  9. **Average Complaint Resolution Time** as a Stat Card
  10. **Before vs After Satisfaction on Fixed Projects** as a Paired Bar Chart

### 4. Realistic Demo Data & Reset
- Pre-loaded with 8 authentic infrastructure projects across Telangana, Uttar Pradesh, Bihar, and Madhya Pradesh.
- Over 30 realistic citizen survey responses in Hindi, English, and Telugu, including opt-outs, partials, and projects scoring below 3.0.
- Resolved complaints with before-and-after satisfaction scores for Paired Bar visualization.
- One-click **"Reset Demo Data"** button in the top navigation header.

---

## 📁 Project Structure

```
janvoice/
├── client/                     # Frontend (React 19 + Vite + Tailwind CSS + Recharts)
│   ├── src/
│   │   ├── api/index.js        # The only client module communicating with backend
│   │   ├── components/
│   │   │   ├── CallScreen.jsx  # Simulated incoming & in-call UI with verified badge
│   │   │   ├── ChatBubble.jsx  # Question & answer transcript bubbles with sentiment badges
│   │   │   ├── MicButton.jsx   # Voice recognition trigger (gracefully hidden if unsupported)
│   │   │   ├── StatCard.jsx    # Metric indicator card
│   │   │   └── Charts.jsx      # All Recharts visualizations in one place
│   │   ├── i18n/               # Internationalization strings
│   │   │   ├── en.js           # English questions and UI strings
│   │   │   ├── hi.js           # Hindi questions and UI strings
│   │   │   ├── te.js           # Telugu questions and UI strings
│   │   │   └── index.js
│   │   ├── pages/              # One file per screen
│   │   │   ├── Dashboard.jsx   # Headline numbers, comparison chart, "Needs attention" list
│   │   │   ├── Projects.jsx    # Project catalog with ratings
│   │   │   ├── ProjectDetail.jsx # Specific project feedback & top complaints
│   │   │   ├── Survey.jsx      # The Voice Call Simulator
│   │   │   ├── Feedback.jsx    # All answers and complaints with "Mark as resolved"
│   │   │   └── Impact.jsx      # 10 Data Science metrics and graphs
│   │   ├── App.jsx             # Top bar, navigation tabs, and router
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vite.config.js          # Proxies /api to http://localhost:5000
│   └── package.json
├── server/                     # Backend (Node.js + Express + SQLite)
│   ├── analyzer/
│   │   ├── index.js            # Dual engine: Gemini AI + keyword fallback
│   │   └── keywords.js         # Multilingual dictionary (en, hi, te, Hinglish, phonetic)
│   ├── analytics/
│   │   └── index.js            # Database queries computing all 10 Impact & Dashboard metrics
│   │── db/
│   │   ├── schema.js           # Creates projects, surveys, answers, complaints tables
│   │   ├── demoData.js         # 8 projects, 30+ multilingual responses, before/after data
│   │   └── index.js            # Database connector (better-sqlite3)
│   ├── routes/
│   │   ├── projects.js         # /api/projects list and details
│   │   ├── surveys.js          # /api/surveys start, answer, finish, opt-out
│   │   ├── complaints.js       # /api/complaints list, filter, mark resolved
│   │   ├── analytics.js        # /api/analytics dashboard & impact numbers
│   │   └── demo.js             # /api/demo/reset handler
│   ├── index.js                # Main server entry point
│   └── package.json
├── settings.json               # Optional Gemini API key configuration
├── package.json                # Single start command ("npm start" or "npm run dev")
└── README.md
```

---

## ⚙️ Configuration (Optional AI Key)

Open `settings.json` at root:
```json
{
  "GEMINI_API_KEY": "YOUR_GEMINI_API_KEY_HERE"
}
```
If empty, JanVoice runs in **offline mode**, using the keyword and phonetic analyzer.

---

## 🧪 Testing the Integration

Run:
```bash
npm test
```
Or directly inspect the running server healthcheck at `http://localhost:5000/api/health`.
