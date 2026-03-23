const express = require('express');
const db = require('../services/db');

const router = express.Router();

/**
 * GET /api/transcripts
 * Query: ?limit=50&sessionId=xxx&role=client
 * Returns transcript history
 */
router.get('/', (req, res) => {
  const { limit = 50, sessionId, role } = req.query;

  let query = db.get('transcripts');

  if (sessionId) {
    query = query.filter({ sessionId });
  }

  if (role) {
    query = query.filter({ role });
  }

  const results = query
    .orderBy(['timestamp'], ['desc'])
    .take(parseInt(limit))
    .value();

  res.json({ transcripts: results, total: results.length });
});

/**
 * DELETE /api/transcripts/:id
 * Remove a single transcript entry
 */
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.get('transcripts').find({ id }).value();

  if (!existing) {
    return res.status(404).json({ error: 'Transcript not found' });
  }

  db.get('transcripts').remove({ id }).write();
  res.json({ success: true, id });
});

/**
 * DELETE /api/transcripts
 * Clear all transcripts
 */
router.delete('/', (req, res) => {
  db.set('transcripts', []).write();
  res.json({ success: true, message: 'All transcripts cleared' });
});

module.exports = router;
