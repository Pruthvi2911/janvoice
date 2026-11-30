import express from 'express';
import db from '../db/index.js';
import { analyzeAnswer } from '../analyzer/index.js';

const router = express.Router();

// POST /api/surveys/start - Start a new survey call
router.post('/start', (req, res) => {
  try {
    const { projectId, language = 'en' } = req.body;

    if (!projectId) {
      return res.status(400).json({ success: false, error: 'Project ID is required' });
    }

    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Generate anonymous resident identifier like "Resident #1042"
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const residentId = `Resident #${randomSuffix}`;

    const stmt = db.prepare(`
      INSERT INTO surveys (project_id, resident_id, language, status, current_question, started_at)
      VALUES (?, ?, ?, 'in_progress', 1, datetime('now'))
    `);
    const info = stmt.run(projectId, residentId, language);

    res.json({
      success: true,
      data: {
        surveyId: info.lastInsertRowid,
        residentId,
        projectId: project.id,
        projectName: project.name,
        department: project.department,
        category: project.category,
        language,
        currentQuestion: 1
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/surveys/answer - Submit an answer, run real-time analysis, check for follow-up
router.post('/answer', async (req, res) => {
  try {
    const { surveyId, questionId, questionText, answerText, isFollowup = false } = req.body;

    if (!surveyId || !questionId || answerText === undefined) {
      return res.status(400).json({ success: false, error: 'Missing required answer fields' });
    }

    const survey = db.prepare(`
      SELECT s.*, p.category, p.department, p.name as projectName 
      FROM surveys s
      JOIN projects p ON p.id = s.project_id
      WHERE s.id = ?
    `).get(surveyId);

    if (!survey) {
      return res.status(404).json({ success: false, error: 'Survey not found' });
    }

    // Run analyzer (AI if key exists, otherwise keyword fallback)
    const analysis = await analyzeAnswer(answerText, Number(questionId), survey.category);

    // Save answer to database
    const insertAnswer = db.prepare(`
      INSERT INTO answers (survey_id, question_id, question_text, answer_text, sentiment, score, complaint_type, is_followup, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `);
    const ansInfo = insertAnswer.run(
      surveyId,
      questionId,
      questionText || `Question ${questionId}`,
      answerText,
      analysis.sentiment,
      analysis.score,
      analysis.complaint_type,
      isFollowup ? 1 : 0
    );

    // If negative sentiment or complaint detected, log into complaints table
    let complaintCreated = null;
    if (analysis.sentiment === 'negative' || analysis.complaint_type) {
      const complaintType = analysis.complaint_type || 'other';
      const insertComplaint = db.prepare(`
        INSERT INTO complaints (survey_id, project_id, answer_id, resident_id, complaint_type, complaint_text, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'open', datetime('now'))
      `);
      const compInfo = insertComplaint.run(
        surveyId,
        survey.project_id,
        ansInfo.lastInsertRowid,
        survey.resident_id,
        complaintType,
        answerText
      );
      complaintCreated = {
        id: compInfo.lastInsertRowid,
        complaintType,
        status: 'open'
      };
    }

    // Determine if follow-up is needed:
    // If answer is negative and not already a follow-up
    const shouldAskFollowup = analysis.sentiment === 'negative' && !isFollowup;

    // Advance question counter or mark completed
    const nextQuestionId = shouldAskFollowup ? questionId : Number(questionId) + 1;
    const isSurveyComplete = !shouldAskFollowup && Number(questionId) >= 5;

    if (isSurveyComplete) {
      db.prepare(`
        UPDATE surveys 
        SET status = 'completed', completed_at = datetime('now'), current_question = 5 
        WHERE id = ?
      `).run(surveyId);
    } else {
      db.prepare(`
        UPDATE surveys 
        SET current_question = ? 
        WHERE id = ?
      `).run(nextQuestionId, surveyId);
    }

    // Generate short AI summary of what was understood so far
    const answersSummary = db.prepare(`
      SELECT sentiment, score, complaint_type, answer_text 
      FROM answers 
      WHERE survey_id = ?
    `).all(surveyId);

    const avgScore = (answersSummary.reduce((sum, a) => sum + a.score, 0) / answersSummary.length).toFixed(1);
    const notedComplaints = [...new Set(answersSummary.map(a => a.complaint_type).filter(Boolean))];

    res.json({
      success: true,
      data: {
        answerId: ansInfo.lastInsertRowid,
        analysis,
        complaint: complaintCreated,
        shouldAskFollowup,
        nextQuestionId,
        isSurveyComplete,
        summary: {
          residentId: survey.resident_id,
          averageScore: Number(avgScore),
          totalAnswers: answersSummary.length,
          issuesNoted: notedComplaints.length > 0 ? notedComplaints.join(', ') : 'None'
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/surveys/finish - Complete or mark survey partial
router.post('/finish', (req, res) => {
  try {
    const { surveyId, status = 'completed' } = req.body;

    if (!surveyId) {
      return res.status(400).json({ success: false, error: 'Survey ID is required' });
    }

    db.prepare(`
      UPDATE surveys 
      SET status = ?, completed_at = datetime('now')
      WHERE id = ?
    `).run(status, surveyId);

    res.json({ success: true, message: `Survey marked as ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/surveys/opt-out - Citizen opted out / said "No" or "Stop"
router.post('/opt-out', (req, res) => {
  try {
    const { surveyId } = req.body;

    if (!surveyId) {
      return res.status(400).json({ success: false, error: 'Survey ID is required' });
    }

    db.prepare(`
      UPDATE surveys 
      SET status = 'opted_out', completed_at = datetime('now')
      WHERE id = ?
    `).run(surveyId);

    res.json({ success: true, message: 'Survey marked as opted out' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
