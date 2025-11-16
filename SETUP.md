# Portfolio Setup Guide (One File)

A complete, step-by-step guide to run the portfolio website with a working Contact form, SMTP email sending, and Google reCAPTCHA v3 spam protection.

This guide is tailored for Windows + PowerShell.

---

## 1) What’s included

- Static site (index.html, contact.html, styles.css, script.js)
- Email API server (Node.js + Express + Nodemailer) at `server/`
- reCAPTCHA v3 integration (frontend + backend verification)

---

## 2) Prerequisites

- Node.js LTS installed (includes npm)
- An SMTP provider account (Gmail App Password, Outlook, Zoho, etc.)
- Google reCAPTCHA v3 site/secret keys

---

## 3) Configure the Email Server (server/.env)

1. Copy example env and edit it:

```powershell
cd "F:\DFHFJUFIYGIYJFUTFTFYTFRUTFYTCGFXGDDHY\portfolio\New folder\jfgddfgtrcdc\.github\kjwwdewfkjhkfh3iu4h2b3k\server"
Copy-Item .env.example .env
notepad .env
```

2. Fill in your SMTP + reCAPTCHA values. Example (Gmail with App Password):

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your@gmail.com
SMTP_PASS=your_app_password
TO_EMAIL=destination@domain.com
PORT=5000

# reCAPTCHA v3 (get from https://www.google.com/recaptcha/admin/create)
RECAPTCHA_SECRET=your_recaptcha_v3_secret_key
RECAPTCHA_MIN_SCORE=0.5
```

Notes:
- TO_EMAIL is where you want to receive messages. If not set, it defaults to SMTP_USER.
- For Gmail: enable 2‑Step Verification, then create an App Password and use it as SMTP_PASS.

---

## 4) Put your reCAPTCHA Site Key in the Frontend

Replace `YOUR_RECAPTCHA_SITE_KEY` in these files:
- `index.html` (reCAPTCHA script tag)
- `contact.html` (reCAPTCHA script tag)
- `script.js` (inside `grecaptcha.execute('YOUR_RECAPTCHA_SITE_KEY', { action: 'contact_submit' })`)

reCAPTCHA v3 requires your domain to be registered in the admin console. For local development, add `localhost` in the allowed domains.

---

## 5) Install and Start the Email Server

```powershell
cd "F:\DFHFJUFIYGIYJFUTFTFYTFRUTFYTCGFXGDDHY\portfolio\New folder\jfgddfgtrcdc\.github\kjwwdewfkjhkfh3iu4h2b3k\server"
npm install
npm run start
```

- Server runs at: http://localhost:5000
- Health check: open http://localhost:5000/health

---

## 6) Serve the Frontend (so reCAPTCHA works)

Open the folder that contains `index.html` and serve it locally:

```powershell
cd "F:\DFHFJUFIYGIYJFUTFTFYTFRUTFYTCGFXGDDHY\portfolio\New folder\jfgddfgtrcdc\.github\kjwwdewfkjhkfh3iu4h2b3k"
npx serve . -l 5500
```

- Site: http://localhost:5500/
- Contact page: http://localhost:5500/contact.html

You can also use VS Code’s “Live Server” extension—the key is to use http://localhost (not file://) because reCAPTCHA checks the domain.

---

## 7) Test the Contact Form

1. Open http://localhost:5500/contact.html
2. Fill out name, email, subject, message (phone optional)
3. Submit
4. Expected:
   - “Sending…” state, then success message
   - You receive an email at `TO_EMAIL`
   - If reCAPTCHA fails or score is low, you’ll see an error

You can also use the contact form section on the home page (index.html).

---

## 8) API Reference (for debugging)

- Health: `GET /health` → `{ status: "ok" }`
- Send message: `POST /api/contact`

Request body (JSON):
```
{
  "name": "Client Name",
  "email": "client@example.com",
  "phone": "+91 90000 00000",  // optional
  "subject": "Project inquiry",
  "message": "Hello, let's build a site.",
  "recaptchaToken": "token-from-grecaptcha-execute"
}
```

Response:
- Success: `{ success: true, message: "Message sent successfully" }`
- Error: `{ error: "..." }` with appropriate HTTP 4xx/5xx

---

## 9) Deploying to Production

- Deploy the server (Render, Railway, Fly.io, Azure, etc.)
  - Set the same environment variables there
- Update frontend to call your deployed URL (replace `http://localhost:5000` in `script.js` and any inline usage)
- Ensure your production domain is added in the reCAPTCHA admin console
- Optional (recommended): tighten CORS on the server to your domain only

Example production fetch URL change in `script.js`:
```js
const API_BASE = 'https://your-deployed-api.example.com';
// ...
const res = await fetch(`${API_BASE}/api/contact`, { /* ... */ });
```

---

## 10) Troubleshooting

- Authentication failed / Email not sent
  - Check SMTP_USER/PASS, host, port, and SECURE
  - Gmail: use App Password (not your normal password)
- reCAPTCHA error or low score
  - Confirm site key in HTML and `script.js`
  - Confirm secret in server `.env`
  - Make sure the domain (localhost or your prod domain) is added in reCAPTCHA settings
  - Raise/lower `RECAPTCHA_MIN_SCORE` to tune strictness
- Network/CORS
  - Server uses permissive CORS in dev; if you restricted it, ensure your frontend origin is allowed
- Mixed content/HTTPS
  - On HTTPS sites, your API should also be HTTPS
- Port already in use
  - Change `PORT` in `.env` and restart

---

## 11) Project Map (key files)

```
<root>
├─ index.html            # Landing page
├─ contact.html          # Dedicated contact page
├─ styles.css            # Global styles
├─ script.js             # UI, form wiring, reCAPTCHA token fetch
├─ SETUP.md              # This guide
└─ server/
   ├─ server.js          # Express server + Nodemailer + reCAPTCHA verify
   ├─ package.json       # Server dependencies
   ├─ .env.example       # Template env for SMTP + reCAPTCHA
   └─ README.md          # Server-only notes
```

---

## 12) Customization Tips

- Update social links, profile image, and copy in `index.html`
- Modify colors/typography in `styles.css` (CSS variables at the top)
- Edit skill values in `index.html` and animations in `script.js`
- Change the reCAPTCHA action string if desired (currently `contact_submit`)

---

You’re all set. Follow sections 3–7 for local run, then section 9 for deployment. If you want, I can also add environment switching (dev/prod) for the API URL and site key—just ask.
