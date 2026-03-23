const express = require('express');
const { loadGlossary, saveGlossary } = require('../services/glossary');

const router = express.Router();

/**
 * GET /api/glossary
 * Returns the current custom glossary
 */
router.get('/', (req, res) => {
  const glossary = loadGlossary();
  res.json({ glossary });
});

/**
 * PUT /api/glossary
 * Body: { glossary: { term: replacement, ... } }
 * Replaces the entire glossary
 */
router.put('/', (req, res) => {
  const { glossary } = req.body;

  if (!glossary || typeof glossary !== 'object' || Array.isArray(glossary)) {
    return res.status(400).json({ error: 'Glossary must be an object { term: replacement }' });
  }

  saveGlossary(glossary);
  res.json({ success: true, glossary });
});

/**
 * POST /api/glossary
 * Body: { term: string, replacement: string }
 * Add or update a single term
 */
router.post('/', (req, res) => {
  const { term, replacement } = req.body;

  if (!term || !replacement) {
    return res.status(400).json({ error: 'Both "term" and "replacement" are required' });
  }

  const glossary = loadGlossary();
  glossary[term] = replacement;
  saveGlossary(glossary);

  res.json({ success: true, term, replacement, glossary });
});

/**
 * DELETE /api/glossary/:term
 * Remove a specific term from glossary
 */
router.delete('/:term', (req, res) => {
  const { term } = req.params;
  const glossary = loadGlossary();

  if (!(term in glossary)) {
    return res.status(404).json({ error: `Term "${term}" not found in glossary` });
  }

  delete glossary[term];
  saveGlossary(glossary);

  res.json({ success: true, term, glossary });
});

module.exports = router;
