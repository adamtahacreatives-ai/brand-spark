# Brand Brief

A premium, production-ready multi-step branding brief form.  
Bilingual (English / Arabic · LTR / RTL), fully validated, with email confirmation and Google Sheets logging.

---

## Stack

| Layer    | Tech                                        |
|----------|---------------------------------------------|
| Frontend | HTML5 · CSS3 · Vanilla JS                   |
| Backend  | Node.js · Express.js                        |
| Email    | Nodemailer (SMTP / Gmail)                   |
| Database | Google Sheets API v4                        |
| Deploy   | Vercel (frontend) · Render (full-stack)     |

---

## Project structure

```
branding-brief/
├── frontend/
│   ├── index.html
│   ├── success.html
│   └── assets/
│       ├── css/style.css
│       └── js/script.js
│
├── backend/
│   ├── server.js
│   ├── routes/submit.js
│   ├── utils/
│   │   ├── email.js
│   │   ├── sheets.js
│   │   └── sanitize.js
│   └── config/constants.js
│
├── .env.example
├── .gitignore
├── package.json
├── vercel.json
├── render.yaml
└── README.md
```

---

## Local setup

### 1. Clone and install

```bash
git clone https://github.com/your-username/brand-brief.git
cd brand-brief
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Open `.env` and fill in:

| Variable                        | Description                                         |
|---------------------------------|-----------------------------------------------------|
| `SMTP_HOST`                     | Your SMTP host (e.g. `smtp.gmail.com`)              |
| `SMTP_PORT`                     | `587` (TLS) or `465` (SSL)                          |
| `SMTP_USER`                     | Your email address                                  |
| `SMTP_PASS`                     | Your email App Password (not your real password)    |
| `ADMIN_EMAIL`                   | Where new brief notifications are sent              |
| `FROM_ADDRESS`                  | Sender name + address for outgoing emails           |
| `GOOGLE_SERVICE_ACCOUNT_JSON`   | Full JSON content of your service account key       |
| `GOOGLE_SHEET_ID`               | ID from your Google Sheets URL                      |
| `GOOGLE_SHEET_NAME`             | Tab name (default: `Submissions`)                   |
| `ALLOWED_ORIGINS`               | Comma-separated allowed CORS origins                |

### 3. Gmail App Password

1. Enable 2-factor authentication on your Google account  
2. Go to **Google Account → Security → App passwords**  
3. Generate a password for "Mail" → copy it into `SMTP_PASS`

### 4. Google Sheets setup

1. Create a Google Cloud project at [console.cloud.google.com](https://console.cloud.google.com)  
2. Enable the **Google Sheets API**  
3. Create a **Service Account** under **IAM & Admin → Service Accounts**  
4. Download the JSON key file  
5. Paste the entire JSON on one line into `GOOGLE_SERVICE_ACCOUNT_JSON`  
6. Create a Google Sheet and copy the ID from the URL  
7. **Share the sheet** with the service account email (Editor access)  
8. The first row of headers is auto-generated on first submission

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deployment

### Render (recommended — full-stack)

1. Push to GitHub  
2. Create a new **Web Service** on [render.com](https://render.com)  
3. Connect your repo  
4. Set all environment variables in the Render dashboard  
5. Deploy

The `render.yaml` file configures the service automatically.

### Vercel (frontend + serverless)

```bash
npm i -g vercel
vercel --prod
```

Set all environment variables in the Vercel dashboard under **Settings → Environment Variables**.

---

## Features

- **14-step Typeform-style UX** — one question per screen
- **Bilingual** — English & Arabic, auto-detected from browser language, manually switchable
- **RTL / LTR** — full bidirectional support
- **Keyboard navigation** — Enter = next, Shift+Enter = newline in textarea
- **Real-time validation** — required fields, email format, min/max length
- **Premium email report** — dark HTML template sent to admin on every submission
- **Client confirmation email** — bilingual, sent automatically
- **Google Sheets logging** — every submission appended to a spreadsheet
- **Rate limiting** — 10 submissions per IP per 15 minutes
- **XSS protection** — all inputs sanitised server-side
- **CORS** — configurable allowed origins
- **Helmet** — security headers
- **Responsive** — mobile, tablet, desktop, landscape, portrait

---

## Security notes

- Never commit your `.env` file — it is in `.gitignore`  
- Use environment variables / secrets in your hosting dashboard  
- Gmail App Passwords are scoped and can be revoked individually  
- The Google Service Account has no access beyond your shared sheet

---

## License

MIT
