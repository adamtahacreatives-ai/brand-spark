'use strict';

/* ============================================================
   BRAND BRIEF — utils/sanitize.js
   Strip XSS / HTML injection from user input
   ============================================================ */

/**
 * Strips HTML tags and dangerous characters from a string.
 * Does NOT use an external library intentionally — keeps deps minimal.
 */
function sanitize(input) {
  if (typeof input !== 'string') return '';

  return input
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove script protocol refs
    .replace(/javascript:/gi, '')
    .replace(/vbscript:/gi, '')
    .replace(/data:/gi, '')
    // Collapse excessive whitespace (keep newlines for textareas)
    .replace(/[ \t]{2,}/g, ' ')
    // Trim
    .trim()
    // Limit absolute length as safety net
    .slice(0, 2000);
}

/**
 * Sanitise an entire object of string fields.
 */
function sanitizeObject(obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    result[key] = typeof value === 'string' ? sanitize(value) : value;
  }
  return result;
}

module.exports = { sanitize, sanitizeObject };
