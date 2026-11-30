import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { KEYWORDS } from './keywords.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to read AI API key from settings.json or env
function getApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  if (process.env.AI_API_KEY) return process.env.AI_API_KEY;

  const settingsPath = path.resolve(__dirname, '../../settings.json');
  if (fs.existsSync(settingsPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
      if (data.GEMINI_API_KEY && data.GEMINI_API_KEY.trim()) {
        return data.GEMINI_API_KEY.trim();
      }
      if (data.AI_API_KEY && data.AI_API_KEY.trim()) {
        return data.AI_API_KEY.trim();
      }
    } catch {
      // ignore json parse error
    }
  }
  return null;
}

export function analyzeWithKeywords(answerText, questionId, projectCategory = 'roads') {
  const text = (answerText || '').trim().toLowerCase();
  
  let sentiment = 'neutral';
  let score = 3;
  let complaint_type = null;

  // 1. Check for rating numbers in Question 3 or general answers
  if (questionId === 3 || /\b[1-5]\b/.test(text)) {
    for (const item of KEYWORDS.ratings) {
      if (item.pattern.test(text)) {
        score = item.score;
        sentiment = item.sentiment;
        break;
      }
    }
    // If exact single digit
    const digitMatch = text.match(/\b([1-5])\b/);
    if (digitMatch) {
      score = parseInt(digitMatch[1], 10);
      if (score <= 2) sentiment = 'negative';
      else if (score === 3) sentiment = 'neutral';
      else sentiment = 'positive';
    }
  } else if (questionId === 4) {
    // Question 4: "Did the work cause you any trouble during or after?"
    // Answering "yes" means trouble happened (negative). Answering "no" means no trouble (positive).
    const isNoTrouble = KEYWORDS.negative.some(w => text.includes(w.toLowerCase())) || 
                        /\b(no|nope|nahi|nahin|ledu|koi dikkat nahi|koi samasya nahi|no problem|no trouble)\b/i.test(text);
    const isTrouble = KEYWORDS.positive.some(w => text.includes(w.toLowerCase())) ||
                      /\b(yes|yeah|haan|ha|avunu|trouble|dikkat|samasya|ibbandi|pareshani)\b/i.test(text);

    if (isNoTrouble && !text.includes('samasya') && !text.includes('dikkat') && !text.includes('ibbandi')) {
      sentiment = 'positive';
      score = 5;
    } else if (isTrouble) {
      sentiment = 'negative';
      score = 2;
    }
  } else if (questionId === 5) {
    // Question 5: "Any complaint, or anything to tell the officials?"
    // "No complaint" / "No" / "Nahi" / "Ledu" means satisfied / no issue
    const isNoComplaint = /\b(no|nope|nahi|nahin|ledu|kuch nahi|nothing|no complaint|koi shikayat nahi|firyaaduledu|all good|shandar)\b/i.test(text);
    if (isNoComplaint) {
      sentiment = 'positive';
      score = 5;
      complaint_type = null;
    } else {
      // If there's content that isn't simple 'no', usually it's a complaint or observation
      let posCount = KEYWORDS.positive.filter(w => text.includes(w.toLowerCase())).length;
      let negCount = KEYWORDS.negative.filter(w => text.includes(w.toLowerCase())).length;

      if (posCount > negCount && !text.includes('problem') && !text.includes('kharab') && !text.includes('baaledu')) {
        sentiment = 'positive';
        score = 4;
      } else {
        sentiment = 'negative';
        score = 2;
      }
    }
  } else {
    // Questions 1, 2, follow-up
    let posCount = KEYWORDS.positive.filter(w => text.includes(w.toLowerCase())).length;
    let negCount = KEYWORDS.negative.filter(w => text.includes(w.toLowerCase())).length;
    let neuCount = KEYWORDS.neutral.filter(w => text.includes(w.toLowerCase())).length;

    if (negCount > posCount && negCount >= neuCount) {
      sentiment = 'negative';
      score = 1;
    } else if (posCount > negCount && posCount >= neuCount) {
      sentiment = 'positive';
      score = 5;
    } else if (neuCount > 0) {
      sentiment = 'neutral';
      score = 3;
    } else {
      sentiment = 'neutral';
      score = 3;
    }
  }

  // 2. Determine complaint_type if negative or neutral with complaint words
  if (sentiment === 'negative' || (sentiment === 'neutral' && questionId === 5)) {
    let bestType = null;
    let maxMatch = 0;

    for (const [type, kws] of Object.entries(KEYWORDS.complaintKeywords)) {
      const matchCount = kws.filter(kw => text.includes(kw.toLowerCase())).length;
      if (matchCount > maxMatch) {
        maxMatch = matchCount;
        bestType = type;
      }
    }

    if (bestType) {
      complaint_type = bestType;
    } else {
      // Contextual fallback based on project category
      if (projectCategory === 'roads') {
        complaint_type = 'potholes';
      } else if (projectCategory === 'water') {
        complaint_type = 'no water supply';
      } else if (projectCategory === 'drainage') {
        complaint_type = 'waterlogging';
      } else {
        complaint_type = 'other';
      }
    }
  }

  return {
    sentiment,
    score,
    complaint_type,
    analyzer: 'keyword'
  };
}

export async function analyzeAnswer(answerText, questionId, projectCategory = 'roads') {
  const apiKey = getApiKey();
  if (!apiKey) {
    return analyzeWithKeywords(answerText, questionId, projectCategory);
  }

  try {
    const prompt = `You are an AI analyzing citizen feedback for a government infrastructure project in India.
Project category: ${projectCategory}
Question ID: ${questionId}
Citizen Answer: "${answerText}"

Analyze this answer and return a JSON object with:
- "sentiment": "positive" | "neutral" | "negative"
- "score": integer 1 to 5 (1 being worst, 5 being best)
- "complaint_type": one of ["poor quality", "delay", "potholes", "leakage", "waterlogging", "no water supply", "officials unresponsive", "other"] or null if no complaint
- "summary": brief one-sentence english summary of citizen sentiment

Respond strictly with valid JSON only.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });

    if (!response.ok) {
      throw new Error(`AI API failed with status ${response.status}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (candidate) {
      const parsed = JSON.parse(candidate);
      return {
        sentiment: parsed.sentiment || 'neutral',
        score: Math.min(5, Math.max(1, parseInt(parsed.score, 10) || 3)),
        complaint_type: parsed.complaint_type || null,
        summary: parsed.summary,
        analyzer: 'gemini-ai'
      };
    }
  } catch {
    // If AI fails or times out, seamlessly use keywords
  }

  return analyzeWithKeywords(answerText, questionId, projectCategory);
}
