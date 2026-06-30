'use strict';

/* ============================================================
   BRAND BRIEF — utils/email.js
   Resend API or SMTP (Nodemailer) · Premium HTML templates
   Credentials live in server env only — never in the frontend.
   ============================================================ */

const nodemailer = require('nodemailer');
const { getEmailProvider } = require('./config');

const ADMIN_EMAIL_DEFAULT = 'adam.taha.creatives@gmail.com';

/* ── PROVIDER DETECTION ───────────────────────────────────── */
function assertEmailConfigured() {
  const provider = getEmailProvider();
  if (!provider) {
    throw new Error(
      'Email is not configured. Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS in .env'
    );
  }
  return provider;
}

/* ── SMTP TRANSPORT ───────────────────────────────────────── */
function createTransport() {
  return nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    pool: true,
    maxConnections: 5,
  });
}

/* ── SEND SINGLE MESSAGE ───────────────────────────────────── */
async function sendMessage({ to, subject, html, replyTo }) {
  const fromAddress = process.env.FROM_ADDRESS || '"Brand Spark" <onboarding@resend.dev>';
  const provider    = assertEmailConfigured();

  if (provider === 'resend') {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from:    fromAddress,
        to:      [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || `Resend request failed (${response.status})`);
    }
    return data;
  }

  const transport = createTransport();
  try {
    return await transport.sendMail({ from: fromAddress, to, subject, html, replyTo });
  } finally {
    transport.close();
  }
}

/* ── ADMIN EMAIL HTML ─────────────────────────────────────── */
function buildAdminHtml(s) {
  const row = (label, value) => `
    <tr>
      <td style="padding:14px 20px;border-bottom:1px solid #1a1a1a;width:38%;vertical-align:top;">
        <span style="font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#5a5855;">
          ${label}
        </span>
      </td>
      <td style="padding:14px 20px;border-bottom:1px solid #1a1a1a;vertical-align:top;">
        <span style="font-size:14px;color:#d4cfc9;line-height:1.65;">${escapeHtml(String(value || '—'))}</span>
      </td>
    </tr>`;

  const section = (title, rows) => `
    <div style="margin:0 0 6px;">
      <div style="padding:24px 20px 10px;">
        <span style="font-size:10px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#4a4845;">
          ${title}
        </span>
      </div>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid #1a1a1a;">
        ${rows}
      </table>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>New Brand Brief — ${escapeHtml(s.clientName)}</title>
</head>
<body style="margin:0;padding:0;background:#060606;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#060606;padding:48px 20px;">
    <tr><td align="center">

      <!-- Card -->
      <table width="620" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;background:#0d0d0d;border:1px solid #1a1a1a;border-radius:16px;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td style="padding:40px 32px 32px;border-bottom:1px solid #1a1a1a;">
            <p style="margin:0 0 12px;font-size:10px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#4a4845;">
              Brand Brief
            </p>
            <h1 style="margin:0;font-size:28px;font-weight:300;color:#f0ede8;letter-spacing:-0.01em;line-height:1.2;">
              ${escapeHtml(s.clientName)}
            </h1>
            <p style="margin:6px 0 0;font-size:14px;color:#5a5855;">${escapeHtml(s.projectName)}</p>
          </td>
        </tr>

        <!-- Meta strip -->
        <tr>
          <td style="padding:16px 32px;background:#0a0a0a;border-bottom:1px solid #1a1a1a;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px;color:#3a3835;">
                  <strong style="color:#5a5855;font-weight:500;">Submitted</strong>&nbsp;
                  ${new Date(s.timestamp).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })}
                </td>
                <td align="right" style="font-size:11px;color:#3a3835;">
                  <strong style="color:#5a5855;font-weight:500;">ID</strong>&nbsp;${escapeHtml(s.submissionId)}
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:8px 12px;">

            ${section('Project', `
              ${row('Project name', s.projectName)}
              ${row('Overview', s.overview)}
              ${row('Problem solved', s.problem)}
              ${row('Differentiator', s.usp)}
            `)}

            ${section('Audience & Market', `
              ${row('Target audience', s.audience)}
              ${row('Competitors', s.competitors)}
            `)}

            ${section('Brand Direction', `
              ${row('Brand personality', s.personality)}
              ${row('Visual direction', s.artDirection)}
              ${row('Usage contexts', s.usage)}
            `)}

            ${section('Scope & Logistics', `
              ${row('Expectations', s.expectations)}
              ${row('Deadline', s.deadline)}
              ${row('Budget', s.budget)}
            `)}

            ${section('Client', `
              ${row('Name', s.clientName)}
              ${row('Phone', `${s.phoneCountry || ''} ${s.clientPhone || ''}`.trim())}
              ${row('Email', s.clientEmail)}
            `)}

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:24px 32px;border-top:1px solid #1a1a1a;">
            <p style="margin:0;font-size:11px;color:#2e2c2a;text-align:center;letter-spacing:0.06em;">
              Sent automatically by your Brand Brief form
            </p>
          </td>
        </tr>

      </table>
      <!-- /Card -->

    </td></tr>
  </table>
</body>
</html>`;
}

/* ── CLIENT CONFIRMATION EMAIL ────────────────────────────── */
function buildClientHtml(s) {
  const isAr = /[\u0600-\u06FF]/.test(s.clientName);

  return `<!DOCTYPE html>
<html lang="${isAr ? 'ar' : 'en'}" dir="${isAr ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Brief Received</title>
</head>
<body style="margin:0;padding:0;background:#060606;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#060606;padding:48px 20px;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="max-width:580px;width:100%;background:#0d0d0d;border:1px solid #1a1a1a;border-radius:16px;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td style="padding:48px 40px 36px;text-align:center;">
            <!-- Check icon -->
            <div style="width:56px;height:56px;border:1px solid #252525;border-radius:50%;margin:0 auto 32px;display:flex;align-items:center;justify-content:center;">
              <span style="font-size:22px;color:#c9bfaf;">✓</span>
            </div>
            <h1 style="margin:0 0 12px;font-size:32px;font-weight:300;font-style:italic;color:#f0ede8;letter-spacing:-0.01em;">
              ${isAr ? 'شكراً لك.' : 'Thank you.'}
            </h1>
            <p style="margin:0;font-size:15px;color:#6b6863;line-height:1.65;">
              ${isAr
                ? `تم استلام ملخصك. سنراجع كل التفاصيل ونتواصل معك قريباً.`
                : `Your brief has been received. We'll review every detail and be in touch shortly.`
              }
            </p>
          </td>
        </tr>

        <!-- Summary strip -->
        <tr>
          <td style="padding:0 24px 24px;">
            <div style="background:#0a0a0a;border:1px solid #1a1a1a;border-radius:10px;padding:20px 24px;">
              <p style="margin:0 0 14px;font-size:10px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#3a3835;">
                ${isAr ? 'ملخصك' : 'Your brief'}
              </p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:6px 0;font-size:12px;color:#4a4845;">${isAr ? 'الاسم' : 'Name'}</td>
                  <td style="padding:6px 0;font-size:12px;color:#c9bfaf;text-align:${isAr ? 'left' : 'right'}">${escapeHtml(s.clientName)}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;font-size:12px;color:#4a4845;border-top:1px solid #1a1a1a;">${isAr ? 'المشروع' : 'Project'}</td>
                  <td style="padding:6px 0;font-size:12px;color:#c9bfaf;text-align:${isAr ? 'left' : 'right'};border-top:1px solid #1a1a1a;">${escapeHtml(s.projectName)}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0;font-size:12px;color:#4a4845;border-top:1px solid #1a1a1a;">${isAr ? 'رقم الطلب' : 'Reference'}</td>
                  <td style="padding:6px 0;font-size:12px;color:#c9bfaf;text-align:${isAr ? 'left' : 'right'};border-top:1px solid #1a1a1a;">${escapeHtml(s.submissionId)}</td>
                </tr>
              </table>
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:20px 40px 36px;text-align:center;border-top:1px solid #1a1a1a;">
            <p style="margin:0;font-size:11px;color:#2e2c2a;">
              ${isAr
                ? 'إذا كان لديك أي استفسار، تواصل معنا مباشرة.'
                : 'If you have any questions, reply directly to this email.'
              }
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/* ── SEND BOTH EMAILS ─────────────────────────────────────── */
async function sendEmails(submission) {
  const adminEmail = process.env.ADMIN_EMAIL || ADMIN_EMAIL_DEFAULT;

  await sendMessage({
    to:      adminEmail,
    subject: `New Brief — ${submission.clientName} / ${submission.projectName}`,
    html:    buildAdminHtml(submission),
    replyTo: submission.clientEmail,
  });

  try {
    await sendMessage({
      to:      submission.clientEmail,
      subject: `Brief received — ${submission.projectName}`,
      html:    buildClientHtml(submission),
    });
  } catch (err) {
    console.warn('[EMAIL] Client confirmation skipped:', err.message);
  }
}

/* ── HELPERS ──────────────────────────────────────────────── */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = { sendEmails };
