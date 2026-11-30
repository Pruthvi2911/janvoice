import express from 'express';
import db from '../db/index.js';

const router = express.Router();

// GET /api/complaints - List all complaints with filters
router.get('/', (req, res) => {
  try {
    const { projectId, status, complaintType, search } = req.query;

    let query = `
      SELECT 
        c.*,
        p.name as projectName,
        p.category as projectCategory,
        p.state,
        p.district,
        p.department,
        a.sentiment,
        a.score
      FROM complaints c
      JOIN projects p ON p.id = c.project_id
      LEFT JOIN answers a ON a.id = c.answer_id
      WHERE 1=1
    `;

    const params = [];

    if (projectId) {
      query += ` AND c.project_id = ?`;
      params.push(projectId);
    }

    if (status) {
      query += ` AND c.status = ?`;
      params.push(status);
    }

    if (complaintType) {
      query += ` AND c.complaint_type = ?`;
      params.push(complaintType);
    }

    if (search) {
      query += ` AND (c.complaint_text LIKE ? OR c.resident_id LIKE ? OR p.name LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY c.created_at DESC`;

    const complaints = db.prepare(query).all(...params);

    res.json({ success: true, data: complaints });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/complaints/:id/resolve - Mark a complaint as resolved instantly
router.patch('/:id/resolve', (req, res) => {
  try {
    const complaintId = req.params.id;

    const existing = db.prepare('SELECT * FROM complaints WHERE id = ?').get(complaintId);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }

    const newStatus = existing.status === 'resolved' ? 'open' : 'resolved';
    const resolvedAt = newStatus === 'resolved' ? new Date().toISOString().replace('T', ' ').substring(0, 19) : null;

    db.prepare(`
      UPDATE complaints 
      SET status = ?, resolved_at = ?
      WHERE id = ?
    `).run(newStatus, resolvedAt, complaintId);

    const updated = db.prepare(`
      SELECT 
        c.*,
        p.name as projectName,
        p.category as projectCategory
      FROM complaints c
      JOIN projects p ON p.id = c.project_id
      WHERE c.id = ?
    `).get(complaintId);

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
