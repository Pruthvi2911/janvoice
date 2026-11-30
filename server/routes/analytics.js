import express from 'express';
import { getDashboardStats, getImpactAnalytics } from '../analytics/index.js';
import { resetDemoData } from '../db/index.js';

const router = express.Router();

// GET /api/analytics/dashboard - Headline numbers and project comparison
router.get('/dashboard', (req, res) => {
  try {
    const data = getDashboardStats();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/analytics/impact - The full impact & metrics data
router.get('/impact', (req, res) => {
  try {
    const data = getImpactAnalytics();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/demo/reset - Reset demo data to initial pristine realistic state
router.post('/reset', (req, res) => {
  try {
    resetDemoData();
    res.json({ success: true, message: 'Demo data has been reset successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
