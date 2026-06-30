'use strict';

/* ============================================================
   BRAND BRIEF — utils/config.js
   Environment / email configuration helpers
   ============================================================ */

const PLACEHOLDER_PATTERNS = [
  /^your-gmail@gmail\.com$/i,
  /^your-app-password$/i,
  /^re_xxxxxxxx/i,
  /^your-/i,
  /^\.\.\.$/,
  /^changeme$/i,
  /^example\.com$/i,
];

function isPlaceholder(value) {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return PLACEHOLDER_PATTERNS.some(re => re.test(trimmed));
}

function getEmailProvider() {
  if (process.env.RESEND_API_KEY && !isPlaceholder(process.env.RESEND_API_KEY)) {
    return 'resend';
  }
  if (
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    !isPlaceholder(process.env.SMTP_HOST) &&
    !isPlaceholder(process.env.SMTP_USER) &&
    !isPlaceholder(process.env.SMTP_PASS)
  ) {
    return 'smtp';
  }
  return null;
}

function getEmailConfigStatus() {
  const provider = getEmailProvider();
  const adminEmail = process.env.ADMIN_EMAIL || 'adam.taha.creatives@gmail.com';

  if (!provider) {
    return {
      configured: false,
      provider:   null,
      adminEmail,
      message:    'Email is not configured. Add RESEND_API_KEY or real SMTP credentials to .env',
      hint:       'See SETUP-EMAIL.md in the project root for step-by-step instructions.',
    };
  }

  return {
    configured: true,
    provider,
    adminEmail,
    message:    `Email ready via ${provider}`,
    hint:       null,
  };
}

module.exports = { getEmailProvider, getEmailConfigStatus, isPlaceholder };
