# Email setup for Brand Brief form

Submissions fail until **real email credentials** are in your `.env` file.  
The defaults (`your-gmail@gmail.com`, `your-app-password`) are placeholders only.

---

## Quick check

1. Start the server:
   ```bash
   npm run dev
   ```
2. Open: [http://localhost:3000/api/health](http://localhost:3000/api/health)
3. You should see `"configured": true`. If `false`, follow one option below.

**Important:** Open the form at **http://localhost:3000** — not by double-clicking `index.html`. The form needs the backend running.

---

## Option A — Gmail SMTP (free, ~5 minutes)

Use a Gmail account that will **send** the emails (can be the same as `ADMIN_EMAIL` or different).

### Steps

1. Turn on **2-Step Verification** on the Google account:  
   [https://myaccount.google.com/security](https://myaccount.google.com/security)

2. Create an **App Password**:  
   [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)  
   - App: **Mail**  
   - Device: **Other** → name it `Brand Brief`  
   - Copy the 16-character password (no spaces)

3. Edit `.env` in the project root:

   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-real-gmail@gmail.com
   SMTP_PASS=xxxx xxxx xxxx xxxx

   ADMIN_EMAIL=adam.taha.creatives@gmail.com
   FROM_ADDRESS="Brand Brief" <your-real-gmail@gmail.com>
   ```

   Replace `your-real-gmail@gmail.com` and the app password with your values.

4. Restart the server (`Ctrl+C`, then `npm run dev` again).

5. Submit a test brief — you should receive email at `adam.taha.creatives@gmail.com`.

---

## Option B — Resend (recommended for production)

1. Sign up at [https://resend.com](https://resend.com)
2. Create an API key
3. Verify your domain (or use Resend’s test sender for development)
4. Add to `.env`:

   ```env
   RESEND_API_KEY=re_your_actual_key_here
   ADMIN_EMAIL=adam.taha.creatives@gmail.com
   FROM_ADDRESS="Brand Brief" <onboarding@yourdomain.com>
   ```

5. Restart the server.

---

## Dev fallback (testing without email)

While developing, if email is not configured, submissions are **saved locally** to:

```
backend/data/submissions.json
```

The form will still show the Thank You screen. To disable this and force real email:

```env
LOCAL_FALLBACK=false
```

---

## Common errors

| Error | Fix |
|-------|-----|
| `Invalid login` / `BadCredentials` | Wrong `SMTP_USER` or `SMTP_PASS` — use an App Password, not your normal Gmail password |
| `Cannot reach server` | Run `npm run dev` and use `http://localhost:3000` |
| `Email is not configured` | Replace placeholder values in `.env` |
| `CORS` error | Add your site URL to `ALLOWED_ORIGINS` in `.env` |

---

## Production (Render / Vercel)

Set these environment variables in your hosting dashboard (never in frontend code):

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` **or** `RESEND_API_KEY`
- `ADMIN_EMAIL=adam.taha.creatives@gmail.com`
- `FROM_ADDRESS`
- `NODE_ENV=production`
- `LOCAL_FALLBACK=false`
