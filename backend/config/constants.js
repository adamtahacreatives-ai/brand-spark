'use strict';

/* ============================================================
   BRAND BRIEF — config/constants.js
   App-wide constants and utilities
   ============================================================ */

const { randomBytes } = require('crypto');

/**
 * Generate a short, unique submission ID.
 * Format: BB-XXXXXXXX (8 hex chars, uppercase)
 */
function generateId() {
  return 'BB-' + randomBytes(4).toString('hex').toUpperCase();
}

const CONSTANTS = {
  MAX_FIELD_LENGTH: 600,
  MIN_FIELD_LENGTH: 1,
  MAX_REQUEST_SIZE: '64kb',
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX:    10,
  ADMIN_EMAIL:       'adam.taha.creatives@gmail.com',
};

module.exports = { generateId, CONSTANTS };
