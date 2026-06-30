/* ============================================================
   BRAND BRIEF — script.js
   Multi-step form · Bilingual · Validated · Production ready
   ============================================================ */

   
'use strict';

/* ── 0. TRANSLATIONS ─────────────────────────────────────── */
const i18n = {
  en: {
    errRequired:  'This field is required.',
    errEmail:     'Enter a valid email address.',
    errMinLength: 'Please add a bit more detail.',
    errPhone:     'Enter a valid phone number.',
    toastError:   'Something went wrong. Please try again.',
    toastSuccess: 'Brief submitted successfully!',
    submitting:   'Sending your brief…',
    next:         'Next',
    back:         'Back',
    submit:       'Submit',
    start:        'Start',
  },
  ar: {
    errRequired:  'هذا الحقل مطلوب.',
    errEmail:     'أدخل عنوان بريد إلكتروني صحيح.',
    errMinLength: 'يرجى إضافة المزيد من التفاصيل.',
    errPhone:     'أدخل رقم هاتف صحيح.',
    toastError:   'حدث خطأ ما. يرجى المحاولة مجدداً.',
    toastSuccess: 'تم إرسال الملخص بنجاح!',
    submitting:   'جاري إرسال ملخصك…',
    next:         'التالي',
    back:         'السابق',
    submit:       'إرسال',
    start:        'ابدأ',
  },
};

/* ── 1. STATE ────────────────────────────────────────────── */
const STATE = {
  currentStep: 0,
  totalSteps:  15,
  lang:        'en',
  started:     false,
  submitting:  false,
  submitted:   false,
};

/* ── 2. DOM REFERENCES ───────────────────────────────────── */
const DOM = {
  body:           document.body,
  html:           document.documentElement,
  steps:          Array.from(document.querySelectorAll('.step')),
  progressTrack:  document.querySelector('.progress-track'),
  progressFill:   document.getElementById('progressFill'),
  stepCounter:    document.getElementById('stepCounter'),
  stepCurrent:    document.getElementById('stepCurrent'),
  stepTotal:      document.getElementById('stepTotal'),
  backBtn:        document.getElementById('backBtn'),
  nextBtn:        document.getElementById('nextBtn'),
  submitBtn:      document.getElementById('submitBtn'),
  formNav:        document.getElementById('formNav'),
  startBtn:       document.getElementById('startBtn'),
  langToggle:     document.getElementById('langToggle'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  toastContainer: document.getElementById('toastContainer'),
  formShell:      document.getElementById('formShell'),
  form:           document.getElementById('briefForm'),
  successScreen:  document.getElementById('successScreen'),
  successSubmissionId: document.getElementById('successSubmissionId'),
};

/* ── 3. LANGUAGE ─────────────────────────────────────────── */
function detectLanguage() {
  const stored = localStorage.getItem('brief_lang');
  if (stored === 'ar' || stored === 'en') return stored;
  const browser = (navigator.language || navigator.userLanguage || 'en').slice(0, 2);
  return browser === 'ar' ? 'ar' : 'en';
}

function applyLanguage(lang) {
  STATE.lang = lang;
  DOM.html.setAttribute('lang', lang);
  DOM.html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  DOM.body.className = DOM.body.className.replace(/lang-\w+/g, '').trim();
  DOM.body.classList.add(`lang-${lang}`);
  localStorage.setItem('brief_lang', lang);

  // Update all data-en / data-ar elements
  document.querySelectorAll('[data-en]').forEach(el => {
    const text = el.getAttribute(`data-${lang}`);
    if (text) el.textContent = text;
  });

  // Update placeholders
  document.querySelectorAll('[data-placeholder-en]').forEach(el => {
    const ph = el.getAttribute(`data-placeholder-${lang}`);
    if (ph) el.setAttribute('placeholder', ph);
  });

  // Update aria-labels that are data-attributed
  DOM.nextBtn.textContent   = i18n[lang].next;
  DOM.backBtn.textContent   = i18n[lang].back;
  DOM.submitBtn.textContent = i18n[lang].submit;
  if (DOM.startBtn) DOM.startBtn.textContent = i18n[lang].start;

  const loadingText = DOM.loadingOverlay.querySelector('.loading-text');
  if (loadingText) loadingText.textContent = i18n[lang].submitting;

  if (STATE.submitted && DOM.successSubmissionId && !DOM.successSubmissionId.hidden) {
    const id = sessionStorage.getItem('brief_submission_id') || '';
    const refLabel = lang === 'ar' ? 'رقم الطلب' : 'Reference';
    DOM.successSubmissionId.textContent = id ? `${refLabel}: ${id}` : '';
  }

  setDefaultCountryCode();
  updateLayoutClasses();
}

DOM.langToggle.addEventListener('click', () => {
  const next = STATE.lang === 'en' ? 'ar' : 'en';
  applyLanguage(next);
});

/* ── 4. PROGRESS ─────────────────────────────────────────── */
function updateProgress() {
  const pct = STATE.currentStep === 0
    ? 0
    : Math.round((STATE.currentStep / STATE.totalSteps) * 100);
  DOM.progressFill.style.width = `${pct}%`;
  DOM.progressFill.parentElement.setAttribute('aria-valuenow', pct);
  DOM.stepCurrent.textContent = STATE.currentStep === 0 ? '—' : STATE.currentStep;

  if (STATE.currentStep > 0) {
    DOM.stepCounter.classList.add('visible');
  } else {
    DOM.stepCounter.classList.remove('visible');
  }
}

/* ── 5. NAV VISIBILITY ───────────────────────────────────── */
function updateNav() {
  const s = STATE.currentStep;
  const isWelcome = s === 0;
  const isLast    = s === STATE.totalSteps;
  const showNav   = STATE.started && !isWelcome;

  if (showNav) {
    DOM.formNav.hidden = false;
    DOM.formNav.classList.add('is-visible');
    DOM.body.classList.add('is-started');
  } else {
    DOM.formNav.classList.remove('is-visible');
    DOM.formNav.hidden = true;
    if (isWelcome) DOM.body.classList.remove('is-started');
  }

  DOM.backBtn.hidden = !showNav;

  // Submit replaces Next only on the final step
  DOM.nextBtn.hidden   = !showNav || isLast;
  DOM.submitBtn.hidden = !showNav || !isLast;

  if (!isWelcome) validateCurrentStep();
  updateLayoutClasses();
}

/* ── 5b. LAYOUT MODES ────────────────────────────────────── */
function updateLayoutClasses() {
  DOM.body.classList.toggle('is-step-first', STATE.currentStep === 1);
  DOM.body.classList.toggle('is-welcome', STATE.currentStep === 0);
}

function setDefaultCountryCode() {
  const select = document.getElementById('phoneCountry');
  if (!select || select.value) return;
  select.value = '+20';
}

function markInputRefined(stepIndex) {
  const wrap = DOM.steps[stepIndex]?.querySelector('.input-wrap');
  if (wrap) wrap.classList.add('is-refined');
}

function animateInputEnter(stepEl) {
  const wrap = stepEl?.querySelector('.input-wrap');
  if (!wrap) return;
  wrap.classList.remove('is-entering', 'is-refined');
  requestAnimationFrame(() => {
    wrap.classList.add('is-entering');
    setTimeout(() => wrap.classList.remove('is-entering'), 520);
  });
}

/* ── 6. STEP NAVIGATION ──────────────────────────────────── */
function startForm() {
  STATE.started = true;
  goToStep(1, 'forward');
}

function goToStep(target, direction = 'forward') {
  const currentEl = DOM.steps[STATE.currentStep];
  const targetEl  = DOM.steps[target];
  if (!targetEl) return;

  if (target === 0) STATE.started = false;

  // Animate out
  currentEl.classList.add('exit');
  setTimeout(() => {
    currentEl.classList.remove('active', 'exit');

    targetEl.classList.remove('slide-back');
    if (direction === 'back') targetEl.classList.add('slide-back');
    targetEl.classList.add('active');

    STATE.currentStep = target;
    DOM.body.setAttribute('data-step', String(target));
    updateProgress();
    updateNav();
    animateInputEnter(targetEl);

    // Focus first input
    const firstInput = targetEl.querySelector('#clientPhone')
      || targetEl.querySelector('input, textarea, select');
    if (firstInput) {
      requestAnimationFrame(() => firstInput.focus());
    }
  }, 180);
}

function nextStep() {
  if (!validateCurrentStep()) return;
  const leaving = STATE.currentStep;
  markInputRefined(leaving);

  setTimeout(() => {
    if (leaving < STATE.totalSteps) {
      goToStep(leaving + 1, 'forward');
    }
  }, 140);
}

function prevStep() {
  if (STATE.currentStep > 0) {
    goToStep(STATE.currentStep - 1, 'back');
  }
}

/* ── 7. VALIDATION ───────────────────────────────────────── */
function getFieldForStep(stepIndex) {
  const stepEl = DOM.steps[stepIndex];
  if (!stepEl) return null;
  return stepEl.querySelector('input, textarea');
}

function getErrorElForStep(stepIndex) {
  const stepEl = DOM.steps[stepIndex];
  if (!stepEl) return null;
  return stepEl.querySelector('.field__error');
}

function showError(field, errorEl, message) {
  if (!field || !errorEl) return;
  field.classList.add('is-invalid');
  const wrap = field.closest('.input-wrap');
  if (wrap) wrap.classList.add('is-invalid');
  errorEl.textContent = message;
  errorEl.classList.add('visible');
}

function clearError(field, errorEl) {
  if (!field || !errorEl) return;
  field.classList.remove('is-invalid');
  const wrap = field.closest('.input-wrap');
  if (wrap) wrap.classList.remove('is-invalid');
  errorEl.textContent = '';
  errorEl.classList.remove('visible');
}

function validateField(field) {
  if (!field) return true;
  const val    = field.value.trim();
  const isEmail = field.type === 'email';
  const errorEl = field.closest('.step')?.querySelector('.field__error');
  const lang   = STATE.lang;

  if (!val) {
    showError(field, errorEl, i18n[lang].errRequired);
    return false;
  }
  if (val.length < 2) {
    showError(field, errorEl, i18n[lang].errMinLength);
    return false;
  }
  if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    showError(field, errorEl, i18n[lang].errEmail);
    return false;
  }
  clearError(field, errorEl);
  return true;
}

function validatePhoneStep(stepEl) {
  const phone   = stepEl.querySelector('#clientPhone');
  const errorEl = stepEl.querySelector('.field__error');
  const lang    = STATE.lang;
  const digits  = (phone?.value || '').replace(/\D/g, '');

  if (!digits) {
    showError(phone, errorEl, i18n[lang].errRequired);
    return false;
  }
  if (digits.length < 7 || digits.length > 15) {
    showError(phone, errorEl, i18n[lang].errPhone);
    return false;
  }
  clearError(phone, errorEl);
  return true;
}

function validateCurrentStep() {
  const s = STATE.currentStep;
  if (s === 0) return true;
  const stepEl = DOM.steps[s];
  if (!stepEl) return true;
  const required = stepEl.getAttribute('data-required') === 'true';
  if (!required) return true;

  const valid = stepEl.dataset.field === 'phone'
    ? validatePhoneStep(stepEl)
    : validateField(getFieldForStep(s));

  // Enable / disable next
  DOM.nextBtn.disabled   = !valid;
  DOM.submitBtn.disabled = !valid;
  return valid;
}

/* ── 8. LIVE VALIDATION & AUTO-RESIZE ───────────────────── */
function setupFieldListeners() {
  DOM.steps.forEach((stepEl, index) => {
    if (index === 0) return;

    if (stepEl.dataset.field === 'phone') {
      const phone   = stepEl.querySelector('#clientPhone');
      const country = stepEl.querySelector('#phoneCountry');
      phone?.addEventListener('input', () => {
        phone.value = phone.value.replace(/[^\d\s\-()]/g, '');
        validateCurrentStep();
      });
      country?.addEventListener('change', validateCurrentStep);
      phone?.addEventListener('blur', () => validatePhoneStep(stepEl));
      return;
    }

    const field = stepEl.querySelector('input, textarea');
    if (!field) return;

    field.addEventListener('input', () => {
      validateCurrentStep();
      if (field.tagName === 'TEXTAREA') autoResize(field);
    });

    field.addEventListener('blur', () => {
      validateField(field);
    });
  });
}

function autoResize(textarea) {
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight}px`;
}

/* ── 9. KEYBOARD NAVIGATION ──────────────────────────────── */
document.addEventListener('keydown', (e) => {
  const s = STATE.currentStep;

  if (STATE.submitted || STATE.submitting) return;

  if (e.key === 'Enter') {
    const active = DOM.steps[s];
    const isTextarea = active?.querySelector('textarea') === document.activeElement;

    if (isTextarea && !e.shiftKey) {
      // Enter in textarea = next (Shift+Enter = newline)
      e.preventDefault();
      if (!DOM.nextBtn.disabled && !DOM.nextBtn.hidden) nextStep();
      else if (!DOM.submitBtn.disabled && !DOM.submitBtn.hidden) handleSubmit();
    } else if (!isTextarea) {
      e.preventDefault();
      if (s === 0 && DOM.startBtn) {
        startForm();
      } else if (!DOM.nextBtn.disabled && !DOM.nextBtn.hidden) {
        nextStep();
      } else if (!DOM.submitBtn.disabled && !DOM.submitBtn.hidden) {
        handleSubmit();
      }
    }
  }
});

/* ── 10. COLLECT FORM DATA ───────────────────────────────── */
function collectFormData() {
  const get = id => (document.getElementById(id)?.value || '').trim();
  return {
    clientName:   get('clientName'),
    phoneCountry: get('phoneCountry'),
    clientPhone:  get('clientPhone'),
    projectName:  get('projectName'),
    overview:     get('overview'),
    problem:      get('problem'),
    usp:          get('usp'),
    audience:     get('audience'),
    competitors:  get('competitors'),
    personality:  get('personality'),
    artDirection: get('artDirection'),
    usage:        get('usage'),
    expectations: get('expectations'),
    deadline:     get('deadline'),
    budget:       get('budget'),
    clientEmail:  get('clientEmail'),
  };
}

/* ── 11. SUBMISSION ──────────────────────────────────────── */
function lockSubmissionUI() {
  DOM.body.classList.add('is-submitting');
  DOM.form?.setAttribute('aria-busy', 'true');
  DOM.submitBtn.classList.add('is-loading');
  DOM.backBtn.disabled = true;
  DOM.nextBtn.disabled = true;
  DOM.submitBtn.disabled = true;
}

function unlockSubmissionUI() {
  DOM.body.classList.remove('is-submitting');
  DOM.form?.setAttribute('aria-busy', 'false');
  DOM.submitBtn.classList.remove('is-loading');
  DOM.backBtn.disabled = false;
  validateCurrentStep();
}

function showThankYouScreen(submissionId) {
  const currentEl = DOM.steps[STATE.currentStep];

  const reveal = () => {
    STATE.submitted = true;
    STATE.submitting = false;

    DOM.body.classList.add('is-submitted');
    DOM.formShell.classList.add('form-shell--success');
    DOM.form.hidden = true;
    DOM.formNav.hidden = true;
    DOM.formNav.classList.remove('is-visible');
    DOM.submitBtn.classList.remove('is-loading');

    DOM.successScreen.hidden = false;
    requestAnimationFrame(() => {
      DOM.successScreen.classList.add('is-visible');
    });

    if (submissionId && DOM.successSubmissionId) {
      DOM.successSubmissionId.textContent = '';
      DOM.successSubmissionId.hidden = true;
    }

    applyLanguage(STATE.lang);
    DOM.successScreen.focus({ preventScroll: true });
  };

  if (currentEl?.classList.contains('active')) {
    currentEl.classList.add('exit');
    setTimeout(reveal, 200);
  } else {
    reveal();
  }
}

function getSubmitEndpoint() {
  return window.location.protocol === 'file:'
    ? 'http://localhost:3000/api/submit'
    : '/api/submit';
}

async function handleSubmit() {
  if (STATE.submitting || STATE.submitted) return;
  if (!validateCurrentStep()) return;

  STATE.submitting = true;
  DOM.loadingOverlay.classList.add('visible');
  DOM.loadingOverlay.removeAttribute('aria-hidden');
  lockSubmissionUI();

  const payload = collectFormData();

  try {
    const response = await fetch(getSubmitEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      const detail = [data.message, data.hint].filter(Boolean).join(' — ');
      throw new Error(detail || 'Submission failed');
    }

    if (data.warning) {
      console.warn('[Submit]', data.warning);
    }

    markSessionSubmitted(data.submissionId);
    DOM.loadingOverlay.classList.remove('visible');
    DOM.loadingOverlay.setAttribute('aria-hidden', 'true');
    showThankYouScreen(data.submissionId);

  } catch (err) {
    console.error('Submission error:', err);
    STATE.submitting = false;
    DOM.loadingOverlay.classList.remove('visible');
    DOM.loadingOverlay.setAttribute('aria-hidden', 'true');
    unlockSubmissionUI();

    const isNetwork = err instanceof TypeError || /failed to fetch|network/i.test(err.message);
    const message = isNetwork
      ? (STATE.lang === 'ar'
        ? 'تعذّر الاتصال بالخادم. شغّل npm run dev وافتح http://localhost:3000'
        : 'Cannot reach server. Run npm run dev and open http://localhost:3000')
      : (err.message || i18n[STATE.lang].toastError);

    showToast(message, 'error');
  }
}

/* ── 12. TOAST ───────────────────────────────────────────── */
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  DOM.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('exit');
    setTimeout(() => toast.remove(), 200);
  }, 4000);
}

/* ── 13. DUPLICATE PREVENTION ────────────────────────────── */
function checkDuplicateSession() {
  if (!sessionStorage.getItem('brief_submitted')) return;
  const submissionId = sessionStorage.getItem('brief_submission_id') || '';
  showThankYouScreen(submissionId);
}

function markSessionSubmitted(submissionId) {
  sessionStorage.setItem('brief_submitted', '1');
  if (submissionId) {
    sessionStorage.setItem('brief_submission_id', submissionId);
  }
}

/* ── 14. EVENT LISTENERS ─────────────────────────────────── */
function setupEventListeners() {
  // Start
  if (DOM.startBtn) {
    DOM.startBtn.addEventListener('click', startForm);
  }

  // Back
  DOM.backBtn.addEventListener('click', prevStep);

  // Next
  DOM.nextBtn.addEventListener('click', nextStep);

  // Submit
  DOM.submitBtn.addEventListener('click', handleSubmit);
}

/* ── 15. INIT ────────────────────────────────────────────── */
function init() {
  const lang = detectLanguage();
  applyLanguage(lang);
  DOM.stepTotal.textContent = STATE.totalSteps;

  setDefaultCountryCode();
  setupFieldListeners();
  setupEventListeners();

  if (sessionStorage.getItem('brief_submitted')) {
    checkDuplicateSession();
    return;
  }

  DOM.steps[0].classList.add('active');
  updateProgress();
  updateNav();
  updateLayoutClasses();
}

document.addEventListener('DOMContentLoaded', init);
