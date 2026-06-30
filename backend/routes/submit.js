'use strict';

/* ============================================================
   BRAND BRIEF — routes/submit.js
   POST /api/submit
   ============================================================ */

const express        = require('express');
const router         = express.Router();
const { sanitize }   = require('../utils/sanitize');
const { sendEmails } = require('../utils/email');
const { appendSheet} = require('../utils/sheets');
const { generateId } = require('../config/constants');
const { getEmailConfigStatus } = require('../utils/config');

/* ── VALIDATION RULES ─────────────────────────────────────── */
const FIELDS = [
  { key: 'clientName',   label: 'Client Name',          type: 'text',  required: true,  min: 1,  max: 120 },
  { key: 'phoneCountry', label: 'Country Code',         type: 'text',  required: true,  min: 2,  max: 6 },
  { key: 'clientPhone',  label: 'Phone Number',         type: 'phone', required: true,  min: 7,  max: 20 },
  { key: 'projectName',  label: 'Project Name',        type: 'text',  required: true,  min: 1,  max: 120 },
  { key: 'overview',     label: 'Project Overview',     type: 'text',  required: true,  min: 5,  max: 600 },
  { key: 'problem',      label: 'Problem',              type: 'text',  required: true,  min: 5,  max: 600 },
  { key: 'usp',          label: 'Differentiator',       type: 'text',  required: true,  min: 5,  max: 600 },
  { key: 'audience',     label: 'Target Audience',      type: 'text',  required: true,  min: 5,  max: 600 },
  { key: 'competitors',  label: 'Competitors',          type: 'text',  required: true,  min: 2,  max: 600 },
  { key: 'personality',  label: 'Brand Personality',    type: 'text',  required: true,  min: 5,  max: 600 },
  { key: 'artDirection', label: 'Art Direction',        type: 'text',  required: true,  min: 5,  max: 600 },
  { key: 'usage',        label: 'Usage',                type: 'text',  required: true,  min: 2,  max: 600 },
  { key: 'expectations', label: 'Expectations',         type: 'text',  required: true,  min: 5,  max: 600 },
  { key: 'deadline',     label: 'Deadline',             type: 'text',  required: true,  min: 1,  max: 120 },
  { key: 'budget',       label: 'Budget',               type: 'text',  required: true,  min: 1,  max: 120 },
  { key: 'clientEmail',  label: 'Client Email',         type: 'email', required: true,  min: 5,  max: 200 },
];

/* ── VALIDATE PAYLOAD ─────────────────────────────────────── */
function validatePayload(body) {
  const errors = [];
  const cleaned = {};

  for (const field of FIELDS) {
    const raw = typeof body[field.key] === 'string' ? body[field.key] : '';
    const val = raw.trim();

    if (field.required && !val) {
      errors.push(`${field.label} is required.`);
      continue;
    }
    if (val && val.length < field.min) {
      errors.push(`${field.label} is too short.`);
      continue;
    }
    if (val.length > field.max) {
      errors.push(`${field.label} exceeds maximum length.`);
      continue;
    }
    if (field.type === 'email') {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRe.test(val)) {
        errors.push(`${field.label} must be a valid email address.`);
        continue;
      }
    }
    if (field.type === 'phone') {
      const digits = val.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        errors.push(`${field.label} must be a valid phone number.`);
        continue;
      }
      cleaned[field.key] = sanitize(digits);
      continue;
    }
    if (field.key === 'phoneCountry' && !/^\+\d{1,4}$/.test(val)) {
      errors.push(`${field.label} is invalid.`);
      continue;
    }

    cleaned[field.key] = sanitize(val);
  }

  return { errors, cleaned };
}

/* ── POST /api/submit ─────────────────────────────────────── */
router.post('/', async (req, res, next) => {
  try {
    const { errors, cleaned } = validatePayload(req.body);

    if (errors.length > 0) {
      return res.status(422).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const submissionId = generateId();
    const timestamp    = new Date().toISOString();
    const submission   = { ...cleaned, submissionId, timestamp };

    // Run email + sheets concurrently
    const [emailResult, sheetResult] = await Promise.allSettled([
      sendEmails(submission),
      appendSheet(submission),
    ]);

    if (emailResult.status === 'rejected') {
      const reason = emailResult.reason?.message || 'Unknown email error';
      console.error('[EMAIL] Failed:', reason);

      const emailStatus = getEmailConfigStatus();
      return res.status(500).json({
        success: false,
        message: emailStatus.configured
          ? `Email delivery failed: ${reason}`
          : emailStatus.message,
        hint: emailStatus.hint || 'Check SMTP_USER and SMTP_PASS in your .env file.',
      });
    }
    if (sheetResult.status === 'rejected') {
      console.error('[SHEETS] Failed:', sheetResult.reason?.message);
    }

    return res.status(200).json({
      success: true,
      submissionId,
      message: 'Brief submitted successfully.',
    });

  } catch (err) {
    next(err);
  }
});

module.exports = router;
