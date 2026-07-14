import express from 'express';
import path from 'path';
import fs from 'fs';
import net from 'net';
import { PassThrough } from 'stream';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// --- DATABASE PERSISTENCE ENGINE ---
const DB_FILE = path.join(process.cwd(), 'db.json');

function generateSvgAvatar(type: 'blue' | 'purple' | 'emerald' | 'amber') {
  const colorMap = {
    blue: { primary: '#4f8dff', secondary: '#5de0ff' },
    purple: { primary: '#7f5cff', secondary: '#c084fc' },
    emerald: { primary: '#10b981', secondary: '#34d399' },
    amber: { primary: '#f59e0b', secondary: '#fbbf24' }
  };
  const colors = colorMap[type] || colorMap.blue;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="grad-${type}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colors.primary}" />
          <stop offset="100%" stop-color="${colors.secondary}" />
        </linearGradient>
        <filter id="glow-${type}">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <style>
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.95; }
          50% { transform: scale(1.05); opacity: 1; filter: drop-shadow(0 0 8px ${colors.primary}); }
          100% { transform: scale(1); opacity: 0.95; }
        }
        @keyframes rotate-ring {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .core {
          transform-origin: center;
          animation: pulse 3s infinite ease-in-out;
        }
        .ring {
          transform-origin: center;
          animation: rotate-ring 8s infinite linear;
        }
      </style>
      <rect width="100%" height="100%" fill="#020617" rx="20"/>
      <path d="M 10,0 L 10,100 M 20,0 L 20,100 M 30,0 L 30,100 M 40,0 L 40,100 M 50,0 L 50,100 M 60,0 L 60,100 M 70,0 L 70,100 M 80,0 L 80,100 M 90,0 L 90,100" stroke="#1e293b" stroke-width="0.5"/>
      <path d="M 0,10 L 100,10 M 0,20 L 100,20 M 0,30 L 100,30 M 0,40 L 100,40 M 0,50 L 100,50 M 0,60 L 100,60 M 0,70 L 100,70 M 0,80 L 100,80 M 0,90 L 100,90" stroke="#1e293b" stroke-width="0.5"/>
      <circle class="ring" cx="50" cy="50" r="38" stroke="url(#grad-${type})" stroke-width="1.5" stroke-dasharray="15, 10, 5, 10" fill="none" opacity="0.8"/>
      <circle class="core" cx="50" cy="50" r="24" fill="url(#grad-${type})" filter="url(#glow-${type})"/>
      <circle cx="50" cy="50" r="16" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.3"/>
      <line x1="50" y1="26" x2="50" y2="74" stroke="#ffffff" stroke-width="1" opacity="0.4"/>
      <line x1="26" y1="50" x2="74" y2="50" stroke="#ffffff" stroke-width="1" opacity="0.4"/>
      <circle cx="50" cy="50" r="6" fill="#020617"/>
      <circle cx="50" cy="50" r="3" fill="${colors.secondary}"/>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

interface UserSession {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: string;
  company: string;
  gender?: string;
  dob?: string;
  plan: 'free' | 'pro';
  uploadsToday: number;
}

const defaultUser: UserSession = {
  id: 'user-alex',
  email: 'alex@debrief.ai',
  name: 'Alex Rivera',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&auto=format&fit=crop',
  role: 'Product Designer & Solo Founder',
  company: 'SynapseLabs',
  gender: 'Non-binary',
  dob: '1995-10-14',
  plan: 'free',
  uploadsToday: 1
};

let db: {
  users: Record<string, UserSession & { passwordHash: string }>;
  interviews: any[];
  concepts: any[];
} = {
  users: {
    'alex@debrief.ai': { ...defaultUser, passwordHash: 'alex123' }
  },
  interviews: [],
  concepts: []
};

// Seed initial data if db.json is missing or empty
function loadDB() {
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    } catch (e) {
      console.error('Error reading db.json, resetting to baseline', e);
    }
  } else {
    // Save defaults
    saveDB();
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to save db.json', e);
  }
}

loadDB();

// --- SMART PROXY FORWARDER TO FASTAPI ---
let isFastApiOnline = false;
const FASTAPI_URL = process.env.FASTAPI_URL || 'http://127.0.0.1:8000';

async function checkFastApiHealth() {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 800);
    const res = await fetch(`${FASTAPI_URL}/api/health`, { signal: controller.signal });
    clearTimeout(id);
    isFastApiOnline = res.ok;
  } catch (err) {
    isFastApiOnline = false;
  }
}

// Background health checks
checkFastApiHealth();
setInterval(checkFastApiHealth, 5000);

function mapInterviewToFrontend(item: any): any {
  if (!item) return item;
  const textSegments: any[] = [];
  const rawText = item.raw_transcript || '';
  const paragraphs = rawText.split('\n').map((p: any) => p.trim()).filter((p: any) => p.length > 0);

  paragraphs.forEach((p: string, idx: number) => {
    const match = p.match(/^([^:]+):\s*(.+)$/);
    if (match) {
      textSegments.push({
        speaker: match[1].trim(),
        text: match[2].trim(),
        timestamp: `${Math.floor((idx * 2) / 60).toString().padStart(2, '0')}:${((idx * 2) % 60).toString().padStart(2, '0')}`,
        insightId: `ins-${item.id}-${idx}`
      });
    } else {
      const isEven = idx % 2 === 0;
      const speaker = isEven
        ? (item.interviewer_name || 'Alex Rivera')
        : (item.interviewee || 'Prospect');
      textSegments.push({
        speaker,
        text: p,
        timestamp: `${Math.floor((idx * 2) / 60).toString().padStart(2, '0')}:${((idx * 2) % 60).toString().padStart(2, '0')}`,
        insightId: `ins-${item.id}-${idx}`
      });
    }
  });

  if (textSegments.length === 0) {
    textSegments.push({
      speaker: item.interviewee || 'Prospect',
      text: rawText || 'Default raw conversation content mapped to neural index.',
      timestamp: '00:01',
      insightId: `ins-${item.id}-0`
    });
  }

  const conceptsList = item.linked_concepts ? item.linked_concepts.map((c: any) => c.id) : [];

  return {
    id: item.id,
    title: item.title,
    interviewee: item.interviewee || 'Prospect',
    role: item.interview_type || '1-on-1 interview',
    company: item.company || 'NexusTech',
    date: item.date || (item.created_at ? item.created_at.split('T')[0] : new Date().toISOString().split('T')[0]),
    duration: item.duration || '28 min',
    summary: item.summary || 'A custom uploaded transcript containing discussion points and pain points.',
    sentiment: item.sentiment || 'neutral',
    quotesCount: item.quotes ? item.quotes.length : textSegments.length,
    concepts: conceptsList,
    transcript: textSegments,
    interviewType: item.interview_type || '1-on-1 interview',
    interviewerName: item.interviewer_name || 'Alex Rivera'
  };
}

function mapConceptToFrontend(item: any): any {
  if (!item) return item;
  const quotes = (item.supporting_quotes || []).map((quoteStr: string, idx: number) => {
    const match = quoteStr.match(/^"(.+)"\s*—\s*(.+)$/);
    const text = match ? match[1] : quoteStr;
    const speaker = match ? match[2] : 'Interviewee';
    const linkedInt = item.linked_interviews ? item.linked_interviews[idx % item.linked_interviews.length] : null;

    return {
      interviewId: linkedInt ? linkedInt.id : `int-mock-${idx}`,
      interviewee: speaker,
      company: 'Synapse',
      quote: text,
      timestamp: '00:15'
    };
  });

  return {
    id: item.id,
    name: item.title,
    description: item.body_markdown ? item.body_markdown.split('\n')[0].replace(/^#+\s*/, '') : 'Synthesized customer feedback node.',
    frequency: item.mention_count || item.linked_count || 1,
    category: item.type === 'pain_point' ? 'friction' : 'feature_request',
    quotes: quotes.length > 0 ? quotes : [
      {
        interviewId: 'mock-id',
        interviewee: 'Customer',
        company: 'Client Corp',
        quote: 'This concept has been mapped to our vector database.',
        timestamp: '00:00'
      }
    ],
    timeline: [
      { month: 'Jun', count: 1 },
      { month: 'Jul', count: item.mention_count || item.linked_count || 1 }
    ],
    similarityWithOthers: [],
    markdownInsight: item.body_markdown || `# ${item.title}\n\nNo detailed synthesis generated yet.`
  };
}

function mapUserToFrontend(item: any): any {
  if (!item) return item;
  return {
    name: item.name || item.email.split('@')[0],
    email: item.email,
    avatar: item.avatar || generateSvgAvatar('blue'),
    role: item.role || 'Solo Founder & Developer',
    company: item.company || 'My Workspace',
    gender: item.gender || 'Not specified',
    dob: item.dob || '',
    notificationSettings: {
      weeklyDigest: item.weekly_digest !== undefined ? item.weekly_digest : true,
      workspaceActivity: item.workspace_activity !== undefined ? item.workspace_activity : true,
      realtimeAlerts: item.realtime_alerts !== undefined ? item.realtime_alerts : true
    },
    plan: item.plan || 'free',
    subscriptionStatus: item.subscription_status || 'active'
  };
}

app.use('/api', async (req, res, next) => {
  // If FastAPI currently appears offline, do a short probe to avoid immediate fallback
  if (!isFastApiOnline) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 600);
      const probe = await fetch(`${FASTAPI_URL}/api/health`, { signal: controller.signal });
      clearTimeout(id);
      if (probe.ok) {
        isFastApiOnline = true;
      }
    } catch (e) {
      // keep existing isFastApiOnline value (false)
    }
    if (!isFastApiOnline) {
      return next();
    }
  }

  const isMultipart = (headers: Record<string, any>) => {
    const contentType = headers['content-type'] || headers['Content-Type'] || '';
    return typeof contentType === 'string' && contentType.includes('multipart/form-data');
  };

  console.log(`[Proxy Request] Method: ${req.method}, Path: ${req.url}, Original: ${req.originalUrl}`);

  try {
    const targetUrl = `${FASTAPI_URL}/api${req.url}`;
    const headers: HeadersInit = {};
    for (const [key, val] of Object.entries(req.headers)) {
      if (val !== undefined && key !== 'host' && key !== 'connection') {
        headers[key] = Array.isArray(val) ? val.join(', ') : val;
      }
    }

    const init: RequestInit = {
      method: req.method,
      headers,
    };

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      if (isMultipart(req.headers)) {
        const contentType = req.headers['content-type'] || req.headers['Content-Type'];
        console.log('[Proxy Multipart] Forwarding multipart request with Content-Type:', contentType);

        const rawBody = await new Promise<Buffer>((resolve, reject) => {
          const buffers: Buffer[] = [];
          req.on('data', (chunk) => buffers.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
          req.on('end', () => resolve(Buffer.concat(buffers)));
          req.on('error', reject);
        });

        init.body = rawBody;
        headers['content-length'] = String(rawBody.length);
      } else {
        let body = req.body;
        if (req.url.startsWith('/auth/update') && body) {
          const flatBody = { ...body };
          if (body.notificationSettings) {
            flatBody.weekly_digest = body.notificationSettings.weeklyDigest;
            flatBody.workspace_activity = body.notificationSettings.workspaceActivity;
            flatBody.realtime_alerts = body.notificationSettings.realtimeAlerts;
            delete flatBody.notificationSettings;
          }
          init.body = JSON.stringify(flatBody);
        } else if (typeof body === 'string') {
          init.body = body;
        } else if (req.headers['content-type'] && req.headers['content-type'].includes('application/x-www-form-urlencoded')) {
          init.body = new URLSearchParams(body).toString();
        } else {
          init.body = JSON.stringify(body);
        }
      }
    }

    const response = await fetch(targetUrl, init);
    const contentType = response.headers.get('content-type') || '';

    response.headers.forEach((value, name) => {
      if (name !== 'connection' && name !== 'keep-alive' && name !== 'set-cookie') {
        res.setHeader(name, value);
      }
    });

    // Copy Set-Cookie headers correctly (handling multiple cookies/expires commas)
    if (typeof response.headers.getSetCookie === 'function') {
      const cookies = response.headers.getSetCookie();
      if (cookies && cookies.length > 0) {
        res.setHeader('Set-Cookie', cookies);
      }
    } else {
      const cookieHeader = response.headers.get('set-cookie');
      if (cookieHeader) {
        res.setHeader('Set-Cookie', cookieHeader);
      }
    }

    res.status(response.status);

    if (contentType.includes('application/json')) {
      const json = await response.json();
      console.log(`[Proxy Response] Path: ${req.url}, Status: ${response.status}, JSON:`, json);

      if (req.url.startsWith('/interviews')) {
        if (Array.isArray(json)) {
          return res.json(json.map(mapInterviewToFrontend));
        } else if (json && json.id) {
          return res.json(mapInterviewToFrontend(json));
        }
      } else if (req.url.startsWith('/concepts')) {
        if (Array.isArray(json)) {
          return res.json(json.map(mapConceptToFrontend));
        } else if (json && json.id) {
          return res.json(mapConceptToFrontend(json));
        }
      } else if (req.url.startsWith('/auth/signup') || req.url.startsWith('/auth/login')) {
        if (json && json.email) {
          console.log("[Proxy Intercept] Formatting signup/login response for user:", json.email);
          return res.json({
            user: mapUserToFrontend(json),
            token: "dummy-session-token"
          });
        } else {
          console.warn("[Proxy Intercept] signup/login response JSON lacks email:", json);
        }
      } else if (req.url.startsWith('/auth/me') || req.url.startsWith('/auth/update')) {
        if (json && json.email) {
          return res.json(mapUserToFrontend(json));
        }
      }

      return res.json(json);
    } else {
      const text = await response.text();
      return res.send(text);
    }
  } catch (proxyErr) {
    console.error("Proxy error forwarding to FastAPI:", proxyErr);
    return next();
  }
});

// --- API MIDDLEWARE ---
let activeSessions: Record<string, string> = {}; // token -> email

function getCurrentUser(req: express.Request): UserSession | null {
  const authHeader = req.headers.authorization;
  let token = '';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(';').reduce((acc, c) => {
      const [k, v] = c.trim().split('=');
      acc[k] = v;
      return acc;
    }, {} as Record<string, string>);
    token = cookies['access_token'] || '';
  }

  const email = activeSessions[token];
  if (email && db.users[email]) {
    return db.users[email];
  }
  return null;
}

// --- HEALTH & STATUS ENDPOINTS ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Debrief Neural Core' });
});

// --- AUTHENTICATION APIs ---
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ detail: 'Name, email, and password tokens required.' });
  }

  const lowerEmail = email.toLowerCase().trim();
  if (db.users[lowerEmail]) {
    return res.status(400).json({ detail: 'A user node with this email already exists.' });
  }

  const newUser: UserSession & { passwordHash: string } = {
    id: `user-${Date.now()}`,
    email: lowerEmail,
    name,
    avatar: generateSvgAvatar('blue'),
    role: 'Product Researcher',
    company: 'NexusCorp',
    gender: '',
    dob: '',
    plan: 'free',
    uploadsToday: 0,
    passwordHash: password
  };

  db.users[lowerEmail] = newUser;
  saveDB();

  const token = `tok-${Date.now()}-${Math.random().toString(36).substring(2)}`;
  activeSessions[token] = lowerEmail;

  res.cookie('access_token', token, { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 7 });
  const { passwordHash, ...userOut } = newUser;
  res.status(201).json({ user: userOut, token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ detail: 'Email and password required.' });
  }

  const lowerEmail = email.toLowerCase().trim();
  const user = db.users[lowerEmail];
  if (!user || user.passwordHash !== password) {
    return res.status(401).json({ detail: 'Incorrect email or authentication credentials.' });
  }

  const token = `tok-${Date.now()}-${Math.random().toString(36).substring(2)}`;
  activeSessions[token] = lowerEmail;

  res.cookie('access_token', token, { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 7 });
  const { passwordHash, ...userOut } = user;
  res.json({ user: userOut, token });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('access_token');
  res.json({ status: 'success', detail: 'Successfully logged out of active node.' });
});

app.get('/api/auth/me', (req, res) => {
  const user = getCurrentUser(req);
  if (!user) {
    return res.json(db.users['alex@debrief.ai'] || defaultUser);
  }
  res.json(user);
});

app.post('/api/auth/update', (req, res) => {
  const user = getCurrentUser(req);
  const email = user ? user.email : 'alex@debrief.ai';

  const { name, role, company, gender, dob, avatar } = req.body;

  if (!db.users[email]) {
    db.users[email] = {
      id: `user-${email.split('@')[0]}`,
      email,
      name: name || 'Alex Rivera',
      avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&auto=format&fit=crop',
      role: role || 'Product Designer & Solo Founder',
      company: company || 'SynapseLabs',
      gender: gender || 'Non-binary',
      dob: dob || '1995-10-14',
      plan: 'free',
      uploadsToday: 0,
      passwordHash: ''
    };
  }

  if (name !== undefined) db.users[email].name = name;
  if (role !== undefined) db.users[email].role = role;
  if (company !== undefined) db.users[email].company = company;
  if (gender !== undefined) db.users[email].gender = gender;
  if (dob !== undefined) db.users[email].dob = dob;
  if (avatar !== undefined) db.users[email].avatar = avatar;

  saveDB();
  const { passwordHash, ...userOut } = db.users[email];
  res.json(userOut);
});

// --- BILLING / PAYMENT ENDPOINTS ---
app.get('/api/billing/status', (req, res) => {
  const user = getCurrentUser(req);
  const currentPlan = user ? user.plan : 'free';
  const uploadsCount = user ? user.uploadsToday : 1;

  res.json({
    plan: currentPlan,
    subscription_status: 'active',
    limits: {
      max_uploads_per_day: currentPlan === 'pro' ? 'Unlimited' : 3,
      max_concepts: currentPlan === 'pro' ? 'Unlimited' : 5,
      uploads_today: uploadsCount,
      concepts_created: currentPlan === 'pro' ? 8 : 4
    }
  });
});

app.post('/api/billing/checkout', (req, res) => {
  const user = getCurrentUser(req);
  if (!user) {
    return res.status(401).json({ detail: 'Authentication required for subscription upgrade.' });
  }

  // Real or Simulated payment redirection URL
  // If STRIPE_SECRET_KEY was loaded, we would use Stripe, otherwise we redirect to our custom checkout page
  res.json({
    checkout_url: '/payment-checkout'
  });
});

app.post('/api/billing/upgrade', (req, res) => {
  const user = getCurrentUser(req);
  if (!user) {
    return res.status(401).json({ detail: 'Unauthenticated.' });
  }

  const { plan } = req.body;
  const validPlans = ['free', 'pro'];
  const newPlan = plan && validPlans.includes(plan) ? plan : 'pro';

  db.users[user.email].plan = newPlan;
  saveDB();

  res.json({ status: 'success', plan: newPlan, detail: `Subscription successfully translocated to ${newPlan}.` });
});

app.post('/api/billing/cancel', (req, res) => {
  const user = getCurrentUser(req);
  if (!user) {
    return res.status(401).json({ detail: 'Unauthenticated.' });
  }

  db.users[user.email].plan = 'free';
  saveDB();

  res.json({ status: 'success', plan: 'free', detail: 'Subscription successfully reverted to Sandbox.' });
});

// --- DATA SEEDING HELPER ON FIRST LOAD ---
app.post('/api/seed', (req, res) => {
  const { interviews, concepts, force } = req.body;
  if (force) {
    db.interviews = interviews || [];
    db.concepts = concepts || [];
    // Reset all user plans to free/sandbox, uploads counter, except custom passwords
    Object.keys(db.users).forEach(email => {
      db.users[email].plan = 'free';
      db.users[email].uploadsToday = 0;
    });
  } else {
    if (interviews && db.interviews.length === 0) {
      db.interviews = interviews;
    }
    if (concepts && db.concepts.length === 0) {
      db.concepts = concepts;
    }
  }
  saveDB();
  res.json({ status: 'success', seededInterviews: db.interviews.length, seededConcepts: db.concepts.length });
});

// --- INTERVIEWS APIs ---
app.get('/api/interviews', (req, res) => {
  res.json(db.interviews);
});

app.post('/api/interviews', (req, res) => {
  const { title, interviewee, role, company, date, duration, summary, sentiment, quotesCount, concepts, transcript, interviewType, interviewerName, raw_transcript } = req.body;

  let finalTranscript = transcript || [];
  let finalSummary = summary;
  let finalSentiment = sentiment || 'neutral';
  let finalConcepts = concepts || [];

  if (!finalTranscript.length && raw_transcript) {
    const textSegments: any[] = [];
    const paragraphs = raw_transcript.split('\n').map((p: any) => p.trim()).filter((p: any) => p.length > 0);

    paragraphs.forEach((p: string, idx: number) => {
      const match = p.match(/^([^:]+):\s*(.+)$/);
      if (match) {
        textSegments.push({
          speaker: match[1].trim(),
          text: match[2].trim(),
          timestamp: `${Math.floor((idx * 2) / 60).toString().padStart(2, '0')}:${((idx * 2) % 60).toString().padStart(2, '0')}`,
          insightId: `ins-mock-${Date.now()}-${idx}`
        });
      } else {
        const isEven = idx % 2 === 0;
        const speaker = isEven
          ? (interviewerName || 'Alex Rivera')
          : (interviewee || 'Prospect');
        textSegments.push({
          speaker,
          text: p,
          timestamp: `${Math.floor((idx * 2) / 60).toString().padStart(2, '0')}:${((idx * 2) % 60).toString().padStart(2, '0')}`,
          insightId: `ins-mock-${Date.now()}-${idx}`
        });
      }
    });

    if (textSegments.length === 0) {
      textSegments.push({
        speaker: interviewee || 'Prospect',
        text: raw_transcript,
        timestamp: '00:01',
        insightId: `ins-mock-${Date.now()}-0`
      });
    }

    finalTranscript = textSegments;
    finalSummary = `This conversation represents a custom uploaded transcript containing ${textSegments.length} segments of discussion. It was parsed via the fallback mock engine.`;
    finalSentiment = 'constructive';
    finalConcepts = ['concept-1', 'concept-4'];
  }

  const newInt = {
    id: `int-${Date.now()}`,
    title,
    interviewee: interviewee || 'Prospect',
    role: role || interviewType || 'Lead Researcher',
    company: company || 'NexusTech',
    date: date || new Date().toISOString().split('T')[0],
    duration: duration || '15 min',
    summary: finalSummary || 'A custom uploaded transcript containing discussion points and pain points.',
    sentiment: finalSentiment,
    quotesCount: quotesCount || finalTranscript.length || 2,
    concepts: finalConcepts,
    transcript: finalTranscript,
    interviewType: interviewType || role || '1-on-1 interview',
    interviewerName: interviewerName || 'Alex Rivera'
  };

  db.interviews.unshift(newInt);

  // Increment upload counter for the current user if logged in
  const user = getCurrentUser(req);
  if (user) {
    db.users[user.email].uploadsToday += 1;
  }

  saveDB();
  res.status(201).json(newInt);
});

app.delete('/api/interviews/:id', (req, res) => {
  const { id } = req.params;
  db.interviews = db.interviews.filter(item => item.id !== id);

  // Clean up associated quotes in concepts
  if (db.concepts && Array.isArray(db.concepts)) {
    db.concepts = db.concepts.map(concept => {
      if (concept && Array.isArray(concept.quotes)) {
        const filteredQuotes = concept.quotes.filter((q: any) => q.interviewId !== id);
        return {
          ...concept,
          quotes: filteredQuotes,
          frequency: filteredQuotes.length
        };
      }
      return concept;
    });
  }

  saveDB();
  res.json({ status: 'success', detail: 'Deleted transcript.' });
});

// --- CONCEPTS APIs ---
app.get('/api/concepts', (req, res) => {
  res.json(db.concepts);
});

app.post('/api/concepts/update', (req, res) => {
  const { concepts } = req.body;
  if (concepts) {
    db.concepts = concepts;
    saveDB();
  }
  res.json({ status: 'success' });
});

// --- VITE MIDDLEWARE SETUP ---
const DEFAULT_PORT = Number(process.env.PORT || 3000);
const FALLBACK_PORTS = [DEFAULT_PORT, 3001, 5173, 8080];

async function startServer() {
  const DEFAULT_HMR_PORT = Number(process.env.HMR_PORT || 24678);
  const HMR_PORTS = [DEFAULT_HMR_PORT, 24679, 24680, 24681];

  async function findFreePort(ports: number[]): Promise<number> {
    for (const port of ports) {
      const isFree = await new Promise<boolean>((resolve) => {
        const tester = net.createServer();
        tester.once('error', () => {
          resolve(false);
        });
        tester.once('listening', () => {
          tester.close();
          resolve(true);
        });
        tester.listen(port, 'localhost');
      });
      if (isFree) return port;
    }
    return DEFAULT_HMR_PORT;
  }

  if (process.env.NODE_ENV !== 'production') {
    const hmrPort = await findFreePort(HMR_PORTS);
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          protocol: 'ws',
          host: 'localhost',
          port: hmrPort,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const tryListen = (ports: number[]) => {
    if (ports.length === 0) {
      console.error('[Debrief Server] No available ports to bind. Please free a port or set PORT.');
      process.exit(1);
    }

    const port = ports[0];
    const server = app.listen(port, 'localhost', () => {
      console.log(`[Debrief Server] Running full-stack operations at http://localhost:${port}`);
    });

    server.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`[Debrief Server] Port ${port} already in use, trying next port...`);
        tryListen(ports.slice(1));
      } else {
        console.error('[Debrief Server] Failed to start:', err);
        process.exit(1);
      }
    });
  };

  tryListen(FALLBACK_PORTS);
}

startServer();
