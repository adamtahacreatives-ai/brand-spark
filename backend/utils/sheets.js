'use strict';

/* ============================================================
   BRAND BRIEF — utils/sheets.js
   Google Sheets API v4 — append submission row
   ============================================================ */

const { google } = require('googleapis');

/* ── AUTH ─────────────────────────────────────────────────── */
function getAuth() {
  const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '{}');

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return auth;
}

/* ── APPEND ROW ───────────────────────────────────────────── */
async function appendSheet(submission) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const sheetName     = process.env.GOOGLE_SHEET_NAME || 'Submissions';

  if (!spreadsheetId) {
    console.warn('[SHEETS] GOOGLE_SHEET_ID not set. Skipping.');
    return;
  }

  const auth   = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  const row = [
    submission.timestamp,          // A — Timestamp
    submission.submissionId,       // B — Submission ID
    submission.clientName,         // C — Client Name
    submission.clientEmail,        // D — Client Email
    submission.projectName,        // E — Project Name
    submission.overview,           // F — Overview
    submission.problem,            // G — Problem
    submission.usp,                // H — USP
    submission.audience,           // I — Target Audience
    submission.competitors,        // J — Competitors
    submission.personality,        // K — Brand Personality
    submission.artDirection,       // L — Art Direction
    submission.usage,              // M — Usage
    submission.expectations,       // N — Expectations
    submission.deadline,           // O — Deadline
    submission.budget,             // P — Budget
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range:          `${sheetName}!A:P`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [row],
    },
  });
}

/* ── ENSURE HEADER ROW ────────────────────────────────────── */
async function ensureHeaders() {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const sheetName     = process.env.GOOGLE_SHEET_NAME || 'Submissions';
  if (!spreadsheetId) return;

  const auth   = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  const headers = [
    'Timestamp', 'Submission ID', 'Client Name', 'Client Email',
    'Project Name', 'Overview', 'Problem', 'USP',
    'Target Audience', 'Competitors', 'Brand Personality',
    'Art Direction', 'Usage', 'Expectations', 'Deadline', 'Budget',
  ];

  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetName}!A1:P1`,
  });

  if (!existing.data.values || existing.data.values[0]?.[0] !== 'Timestamp') {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!A1:P1`,
      valueInputOption: 'RAW',
      requestBody: { values: [headers] },
    });
  }
}

module.exports = { appendSheet, ensureHeaders };
