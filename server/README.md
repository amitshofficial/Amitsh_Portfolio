# Contact API Server

This lightweight Express server sends emails from the Contact form using Nodemailer.

## 1) Setup

1. Copy `.env.example` to `.env` and fill your SMTP credentials:

```
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@domain.com
SMTP_PASS=your_app_password
TO_EMAIL=destination_email@domain.com
PORT=5000
```

Tip: For Gmail, enable App Passwords (2FA required) and use:
- SMTP_HOST=smtp.gmail.com
- SMTP_PORT=587
- SMTP_SECURE=false

## 2) Install and Run

From the `server` folder:

```
npm install
npm run start
```

Server runs at http://localhost:5000

Health check:
- GET http://localhost:5000/health

Send message:
- POST http://localhost:5000/api/contact

Body JSON:
```
{
  "name": "Client Name",
  "email": "client@example.com",
  "phone": "+91 90000 00000",
  "subject": "Project inquiry",
  "message": "Hello, let's build a site."
}
```

## 3) Connect Frontend

The `contact.html` page posts to `http://localhost:5000/api/contact`. Update the URL for production.

## 4) Deploying

- Render, Railway, Fly.io, or any Node host
- Set the same environment variables in your host
- Update frontend fetch URL to your deployed API

---
Made for the Amit Sharma portfolio.