'use strict';

/* ============================================================
   BRAND BRIEF — utils/localStore.js
   Dev fallback — persist submissions when email is unavailable
   ============================================================ */

const fs   = require('fs');
const path = require('path');

const DATA_DIR  = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'submissions.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  }
}

async function saveSubmissionLocally(submission) {
  ensureDataFile();
  const existing = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  existing.push(submission);
  fs.writeFileSync(DATA_FILE, JSON.stringify(existing, null, 2), 'utf8');
  console.log(`[LOCAL] Submission saved to ${DATA_FILE}`);
}

module.exports = { saveSubmissionLocally, DATA_FILE };
