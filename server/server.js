import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import OpenAI from 'openai';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';

- dotenv.config();
+ // load a specific env file named main.env (if you prefer that name)
+ dotenv.config({ path: './main.env' });


const app = express();
const PORT = process.env.PORT || 5000;

// Security & logging middleware
app.use(helmet());
app.use(express.json({ limit: '200kb' })); // limit request size
app.use(morgan('combined'));

// CORS: restrict origins (set FRONTEND_ORIGIN in .env). Fallback to localhost for dev.
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';
app.use(cors({ origin: FRONTEND_ORIGIN }));

// Rate limiter for API endpoints to avoid abuse
const apiLimiter = rateLimit({
  windowMs: 60_000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX || '30', 10), // requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', apiLimiter);

// Initialize OpenAI if key present
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

// Utility: simple HTML escape for user content used in emails
function htmlEscape(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ===== CONTACT FORM (send email) =====
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message, recaptchaToken } = req.body ?? {};

    // minimal validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    if (typeof message !== 'string' || message.length > 5000) {
      return res.status(400).json({ error: 'Message too long' });
    }

    // Optional: verify reCAPTCHA v3 if secret provided
    if (process.env.RECAPTCHA_SECRET) {
      if (!recaptchaToken) return res.status(400).json({ error: 'Missing recaptcha token' });

      const verifyResp = await fetch('https://www.google.com/recaptcha/api/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: process.env.RECAPTCHA_SECRET,
          response: recaptchaToken,
        }),
      });
      const verifyJson = await verifyResp.json();
      if (!verifyJson.success) return res.status(400).json({ error: 'Failed recaptcha validation' });

      const minScore = parseFloat(process.env.RECAPTCHA_MIN_SCORE || '0.5');
      if (typeof verifyJson.score === 'number' && verifyJson.score < minScore) {
        return res.status(400).json({ error: 'Low recaptcha score' });
      }
    }

    // Setup SMTP transporter only if SMTP env present
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return res.status(500).json({ error: 'SMTP not configured' });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Verify transporter (will throw if invalid)
    await transporter.verify();

    const toEmail = process.env.TO_EMAIL || process.env.SMTP_USER;

    const mailOptions = {
      from: `Portfolio Contact <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject: `[Portfolio] ${htmlEscape(subject)} - from ${htmlEscape(name)}`,
      replyTo: email,
      html: `
        <h2>New Contact Message</h2>
        <p><strong>Name:</strong> ${htmlEscape(name)}</p>
        <p><strong>Email:</strong> ${htmlEscape(email)}</p>
        <p><strong>Phone:</strong> ${htmlEscape(phone || 'N/A')}</p>
        <p><strong>Subject:</strong> ${htmlEscape(subject)}</p>
        <p><strong>Message:</strong></p>
        <div style="white-space:pre-wrap;">${htmlEscape(message)}</div>
        <hr>
        <p>Sent from Amit Sharma Portfolio Contact Form</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Message sent successfully' });
  } catch (err) {
    console.error('Email send error:', err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// ===== AI CHAT ENDPOINT =====
app.post('/api/chat', async (req, res) => {
  try {
    if (!openai) return res.status(400).json({ error: 'AI not configured' });

    const { messages, sessionId } = req.body ?? {}; // messages: [{role, content}, ...]
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Missing messages' });
    }

    // Basic validation & limits to protect token usage
    if (messages.length > 50) return res.status(400).json({ error: 'Too many messages' });
    for (const m of messages) {
      if (!m.role || !m.content || typeof m.content !== 'string') {
        return res.status(400).json({ error: 'Invalid message format' });
      }
      if (m.content.length > 5000) return res.status(400).json({ error: 'Message too long' });
    }

    // Build messages, ensure only one system prompt (server-side)
    const systemPrompt = process.env.AI_SYSTEM_PROMPT ||
      "You are a helpful assistant for Amit Sharma's portfolio website. Answer briefly and professionally.";
    const filtered = messages.filter(m => m.role !== 'system');
    const payloadMessages = [{ role: 'system', content: systemPrompt }, ...filtered].slice(-20);

    const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo-0125';
    const maxTokens = parseInt(process.env.AI_MAX_TOKENS || '400', 10);

    // Call OpenAI (defensive)
    const resp = await openai.chat.completions.create({
      model,
      messages: payloadMessages,
      temperature: parseFloat(process.env.AI_TEMPERATURE || '0.4'),
      max_tokens: maxTokens,
    });

    const content = resp?.choices?.[0]?.message?.content ?? '';
    // Optional: log usage data for monitoring (not storing content)
    console.log(`AI reply length=${content.length} session=${sessionId || 'anonymous'}`);

    res.json({ content });
  } catch (err) {
    console.error('AI chat error:', err);
    res.status(500).json({ error: 'Chat failed' });
  }
});

// Fallback 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} (CORS: ${FRONTEND_ORIGIN})`);
});
