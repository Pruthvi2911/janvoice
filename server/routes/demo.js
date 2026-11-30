import express from 'express';
import { resetDemoData } from '../db/index.js';

const router = express.Router();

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
