const express  = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// For healthchecks (Session 7): 200 only when the database connection is up.
router.get('/healthz', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ status: dbUp ? 'ok' : 'database unavailable' });
});

module.exports = router;
