import express from 'express';
import db from '../db/index.js';

const router = express.Router();

// GET /api/projects - list of all projects with computed stats
router.get('/', (req, res) => {
  try {
    const projects = db.prepare(`
      SELECT 
        p.*,
        COUNT(DISTINCT s.id) as totalSurveys,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completedSurveys,
        COUNT(DISTINCT c.id) as totalComplaints,
        COUNT(DISTINCT CASE WHEN c.status = 'open' THEN c.id END) as openComplaints,
        ROUND(AVG(a.score), 2) as satisfactionScore
      FROM projects p
      LEFT JOIN surveys s ON s.project_id = p.id
      LEFT JOIN answers a ON a.survey_id = s.id
      LEFT JOIN complaints c ON c.project_id = p.id
      GROUP BY p.id
      ORDER BY p.id ASC
    `).all();

    const formatted = projects.map(p => ({
      ...p,
      satisfactionScore: p.satisfactionScore !== null ? Number(p.satisfactionScore) : null,
      needsAttention: p.satisfactionScore !== null && Number(p.satisfactionScore) < 3.0
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/projects/:id - single project details with feedback and top complaints
router.get('/:id', (req, res) => {
  try {
    const projectId = req.params.id;

    const project = db.prepare(`
      SELECT 
        p.*,
        COUNT(DISTINCT s.id) as totalSurveys,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completedSurveys,
        COUNT(DISTINCT c.id) as totalComplaints,
        COUNT(DISTINCT CASE WHEN c.status = 'open' THEN c.id END) as openComplaints,
        ROUND(AVG(a.score), 2) as satisfactionScore
      FROM projects p
      LEFT JOIN surveys s ON s.project_id = p.id
      LEFT JOIN answers a ON a.survey_id = s.id
      LEFT JOIN complaints c ON c.project_id = p.id
      WHERE p.id = ?
      GROUP BY p.id
    `).get(projectId);

    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // Recent resident answers/feedback for this project
    const feedback = db.prepare(`
      SELECT 
        a.id,
        a.survey_id,
        s.resident_id,
        s.language,
        a.question_id,
        a.question_text,
        a.answer_text,
        a.sentiment,
        a.score,
        a.complaint_type,
        a.is_followup,
        a.created_at
      FROM answers a
      JOIN surveys s ON s.id = a.survey_id
      WHERE s.project_id = ?
      ORDER BY a.created_at DESC
      LIMIT 100
    `).all(projectId);

    // Top complaints for this project
    const topComplaints = db.prepare(`
      SELECT 
        c.complaint_type,
        COUNT(*) as count,
        SUM(CASE WHEN c.status = 'open' THEN 1 ELSE 0 END) as openCount,
        SUM(CASE WHEN c.status = 'resolved' THEN 1 ELSE 0 END) as resolvedCount
      FROM complaints c
      WHERE c.project_id = ?
      GROUP BY c.complaint_type
      ORDER BY count DESC
    `).all(projectId);

    // List of active complaints
    const complaintsList = db.prepare(`
      SELECT *
      FROM complaints
      WHERE project_id = ?
      ORDER BY created_at DESC
    `).all(projectId);

    res.json({
      success: true,
      data: {
        project: {
          ...project,
          satisfactionScore: project.satisfactionScore !== null ? Number(project.satisfactionScore) : null,
          needsAttention: project.satisfactionScore !== null && Number(project.satisfactionScore) < 3.0
        },
        feedback,
        topComplaints,
        complaints: complaintsList
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
