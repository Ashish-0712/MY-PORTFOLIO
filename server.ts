import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express, {type Request, type Response} from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Data directory confined inside project root
const DATA_DIR = path.resolve(__dirname, 'data');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'messages.json');

interface ContactRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
  deliveredVia: 'email' | 'inbox';
}

// Simple in-memory per-IP rate limiter for contact submissions
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const history = (rateLimitMap.get(ip) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  if (history.length >= RATE_LIMIT_MAX) {
    rateLimitMap.set(ip, history);
    return true;
  }
  history.push(now);
  rateLimitMap.set(ip, history);
  return false;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function saveContactMessage(record: ContactRecord): void {
  if (!MESSAGES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  fs.mkdirSync(DATA_DIR, {recursive: true});
  let existing: ContactRecord[] = [];
  if (fs.existsSync(MESSAGES_FILE)) {
    try {
      const raw = fs.readFileSync(MESSAGES_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    } catch {
      existing = [];
    }
  }
  existing.unshift(record);
  // Keep latest 200 entries
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(existing.slice(0, 200), null, 2), 'utf8');
}

// Escape text for PDF literal strings (WinAnsi / ASCII safe)
function pdfEscape(str: string): string {
  const ascii = str
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ');
  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line += ' ' + w;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Generates a standards-compliant single-page PDF 1.4 resume buffer with zero external deps
function buildResumePdf(): Buffer {
  const commands: string[] = [];
  const pageWidth = 612;
  const marginX = 48;
  const rightX = pageWidth - marginX;
  let y = 748;

  const setColor = (r: number, g: number, b: number) => {
    commands.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  };
  const setStroke = (r: number, g: number, b: number) => {
    commands.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  };
  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
  ) => {
    commands.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${yPos} Tm (${pdfEscape(text)}) Tj ET`);
  };
  const drawRule = (yPos: number, width = 0.75) => {
    commands.push(`${width} w ${marginX} ${yPos} m ${rightX} ${yPos} l S`);
  };
  const sectionHeading = (title: string) => {
    y -= 16;
    setColor(0.08, 0.25, 0.56);
    drawText(title.toUpperCase(), marginX, y, 9.5, 'F2');
    y -= 4;
    setStroke(0.18, 0.39, 0.78);
    drawRule(y, 0.75);
    y -= 12;
    setColor(0.12, 0.14, 0.18);
  };
  const paragraph = (text: string, size = 9, maxChars = 98, leading = 12) => {
    for (const ln of wrapText(text, maxChars)) {
      drawText(ln, marginX, y, size, 'F1');
      y -= leading;
    }
  };
  const bullet = (text: string, size = 8.8, maxChars = 94, leading = 11.5) => {
    const lines = wrapText(text, maxChars);
    lines.forEach((ln, idx) => {
      drawText(idx === 0 ? `- ${ln}` : `  ${ln}`, marginX + 6, y, size, 'F1');
      y -= leading;
    });
  };

  // Header
  setColor(0.05, 0.08, 0.18);
  drawText('THUMMALA ASHISH', marginX, y, 22, 'F2');
  y -= 14;
  setColor(0.18, 0.39, 0.78);
  drawText(
    'Computer Science & Engineering Student | Software Developer | AI/ML Enthusiast',
    marginX,
    y,
    9.8,
    'F2',
  );
  y -= 13;
  setColor(0.28, 0.32, 0.4);
  drawText(
    'Hyderabad, India  |  ashishreddy070707@gmail.com  |  github.com/Ashish-0712',
    marginX,
    y,
    8.5,
    'F1',
  );
  y -= 11;
  drawText('linkedin.com/in/ashish-reddy-thummala-593368374', marginX, y, 8.5, 'F1');

  // Profile
  sectionHeading('Summary');
  paragraph(
    'Motivated Computer Science and Engineering undergraduate at Malla Reddy University passionate about software development, artificial intelligence, machine learning, and building real-world technology solutions. Focused on exploring modern technologies, delivering practical applications, and sharpening problem-solving skills.',
    8.9,
    102,
    11.5,
  );

  // Education
  sectionHeading('Education');
  setColor(0.05, 0.08, 0.18);
  drawText('Malla Reddy University - B.Tech in Computer Science and Engineering', marginX, y, 9.5, 'F2');
  setColor(0.28, 0.32, 0.4);
  drawText('2024 - 2028  |  CGPA: 8.2  |  Hyderabad, India', rightX - 185, y, 8.5, 'F1');
  y -= 13;
  setColor(0.05, 0.08, 0.18);
  drawText('Intermediate (MPC)', marginX, y, 9.2, 'F2');
  setColor(0.28, 0.32, 0.4);
  drawText('2022 - 2024  |  95.6%', rightX - 96, y, 8.5, 'F1');
  y -= 13;
  setColor(0.05, 0.08, 0.18);
  drawText('Secondary School', marginX, y, 9.2, 'F2');
  setColor(0.28, 0.32, 0.4);
  drawText('2021 - 2022  |  9.7 CGPA', rightX - 108, y, 8.5, 'F1');
  y -= 6;

  // Technical Skills
  sectionHeading('Technical Skills');
  const skillLines: Array<[string, string]> = [
    ['Programming:', 'Java, Python, C, SQL, MySQL'],
    ['Web Development:', 'HTML, CSS, Bootstrap, JavaScript, REST APIs, Flask'],
    ['Libraries:', 'NumPy, Pandas, Matplotlib'],
    ['Tools:', 'Git, GitHub, VS Code, IntelliJ IDEA, Jupyter Notebook, Power BI, Google Colab, Microsoft Excel'],
    ['Core Concepts:', 'Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks, Machine Learning, Deep Learning'],
  ];
  for (const [label, vals] of skillLines) {
    setColor(0.05, 0.08, 0.18);
    drawText(label, marginX, y, 8.8, 'F2');
    setColor(0.18, 0.22, 0.28);
    const lines = wrapText(vals, 84);
    lines.forEach((ln, idx) => {
      drawText(ln, marginX + 86, y, 8.7, 'F1');
      if (idx < lines.length - 1) y -= 11;
    });
    y -= 12;
  }

  // Experience
  sectionHeading('Experience & Training');
  setColor(0.05, 0.08, 0.18);
  drawText('AI Image Annotation Intern  -  TAO Digital', marginX, y, 9.4, 'F2');
  setColor(0.28, 0.32, 0.4);
  drawText('June 2025 - July 2025', rightX - 96, y, 8.4, 'F1');
  y -= 11.5;
  setColor(0.16, 0.2, 0.26);
  bullet('Performed image annotation and data labeling using bounding boxes, labels, and classification techniques.');
  bullet('Worked with AI, Machine Learning, and Computer Vision projects; reviewed and corrected annotations for accuracy.');
  bullet('Gained hands-on experience in data preprocessing and dataset management.');
  y -= 5;

  setColor(0.05, 0.08, 0.18);
  drawText('Java Programming & DSA Training  -  ByteXL', marginX, y, 9.4, 'F2');
  setColor(0.28, 0.32, 0.4);
  drawText('June 2026 - August 2026', rightX - 108, y, 8.4, 'F1');
  y -= 11.5;
  setColor(0.16, 0.2, 0.26);
  bullet('Core Java, Object-Oriented Programming, and structured problem-solving.');
  bullet('Arrays, strings, linked lists, stacks, queues, searching, and sorting algorithms.');

  // Projects
  sectionHeading('Projects');
  setColor(0.05, 0.08, 0.18);
  drawText('Heart Disease Prediction & Lifestyle Guidance', marginX, y, 9.4, 'F2');
  setColor(0.28, 0.32, 0.4);
  drawText('Python, Flask, Scikit-learn, Pandas, NumPy, Seaborn', rightX - 216, y, 8.1, 'F1');
  y -= 11.5;
  setColor(0.16, 0.2, 0.26);
  bullet('Compared Logistic Regression, SVM, KNN, and Random Forest models; achieved 92% accuracy with Logistic Regression.');
  bullet('Deployed a Flask web application featuring chatbot-based lifestyle guidance. Repo: github.com/Ashish-0712/Heart-Disease-Prediction-Lifestyle-Guidance');
  y -= 5;

  setColor(0.05, 0.08, 0.18);
  drawText('Indian E-Commerce Analytics', marginX, y, 9.4, 'F2');
  setColor(0.28, 0.32, 0.4);
  drawText('Python, Pandas, Matplotlib, Seaborn, Power BI, SQL', rightX - 210, y, 8.1, 'F1');
  y -= 11.5;
  setColor(0.16, 0.2, 0.26);
  bullet('Analysed Indian e-commerce datasets to identify sales trends, customer behaviours, revenue patterns, and key KPIs.');
  bullet('Executed data cleaning, exploratory data analysis, and interactive dashboards. Repo: github.com/Ashish-0712/-E-commerce-Analytics-Project');
  y -= 5;

  setColor(0.05, 0.08, 0.18);
  drawText('Personal Portfolio Website', marginX, y, 9.4, 'F2');
  setColor(0.28, 0.32, 0.4);
  drawText('HTML, CSS, JavaScript, MySQL, Flask', rightX - 150, y, 8.1, 'F1');
  y -= 11.5;
  setColor(0.16, 0.2, 0.26);
  bullet('Designed and developed a responsive personal portfolio showcasing projects, skills, certifications, and achievements.');

  // Certifications
  sectionHeading('Certifications');
  const certs = [
    'Java Programming and Operating System - NPTEL',
    'SQL Practice Queries - CodeChef',
    'JavaScript Practice - CodeChef',
    'HTML/CSS Projects - CodeChef',
    'Data Processing and Visualisation - Accenture | NASSCOM FutureSkills Prime',
    'Exploratory Data Analysis - Accenture | NASSCOM FutureSkills Prime',
    'Acquiring Data - Accenture | NASSCOM FutureSkills Prime',
  ];
  for (const c of certs) {
    bullet(c, 8.7, 98, 11);
  }

  const streamContent = commands.join('\n');
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /MediaBox [0 0 612 792] /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  // Basic security headers appropriate for iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({status: 'ok'});
  });

  app.get('/api/resume', (_req: Request, res: Response) => {
    const pdfBuffer = buildResumePdf();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Thummala_Ashish_Resume.pdf"',
    );
    res.setHeader('Cache-Control', 'no-store');
    res.send(pdfBuffer);
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many messages sent recently. Please wait a minute and try again.',
      });
      return;
    }

    const name = cleanText(req.body?.name, 100);
    const email = cleanText(req.body?.email, 254);
    const subject = cleanText(req.body?.subject, 160);
    const message = cleanText(req.body?.message, 4000);

    if (name.length < 2) {
      res.status(400).json({ok: false, error: 'Please enter your name (at least 2 characters).'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ok: false, error: 'Please enter a valid email address.'});
      return;
    }
    if (subject.length < 2) {
      res.status(400).json({ok: false, error: 'Please enter a subject for your message.'});
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ok: false, error: 'Please write a brief message (at least 10 characters).'});
      return;
    }

    const id = `MSG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    let deliveredVia: 'email' | 'inbox' = 'inbox';

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || 'ashishreddy070707@gmail.com';

    if (resendKey && isValidEmail(toEmail)) {
      try {
        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Portfolio Contact <onboarding@resend.dev>',
            to: [toEmail],
            reply_to: email,
            subject: `[NEXUS Portfolio] ${subject}`,
            text: `From: ${name} <${email}>\nReference: ${id}\n\n${message}`,
          }),
        });
        if (emailResponse.ok) {
          deliveredVia = 'email';
        }
      } catch {
        deliveredVia = 'inbox';
      }
    }

    try {
      saveContactMessage({
        id,
        name,
        email,
        subject,
        message,
        receivedAt: new Date().toISOString(),
        deliveredVia,
      });
    } catch {
      res.status(500).json({
        ok: false,
        error: 'Unable to save your message right now. Please reach out directly by email.',
      });
      return;
    }

    res.status(201).json({
      ok: true,
      id,
      deliveredVia,
      message:
        deliveredVia === 'email'
          ? 'Your message has been delivered to Ashish via email and saved in the inbox.'
          : 'Your message has been saved securely to the portfolio server inbox.',
    });
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.resolve(distDir, 'index.html');
      if (indexPath.startsWith(distDir + path.sep) && fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXUS 3D server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
