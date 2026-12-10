// ============================================================================
// Vercel Serverless API Handler (/api/health, /api/chat, /api/contact)
// Configure keys in Vercel Dashboard -> Project Settings -> Environment Variables
// ============================================================================

function isConfiguredKey(value, placeholder) {
    if (!value) return false;
    const trimmed = String(value).trim();
    return Boolean(trimmed) && trimmed !== placeholder && !trimmed.startsWith('your_');
}

const PORTFOLIO_SYSTEM_INSTRUCTION = `You are Rohan Badhe's helpful, concise AI portfolio assistant embedded on his personal portfolio website.

Answer visitor questions accurately using ONLY the verified facts below. Keep replies clear, friendly, and concise (usually 2-5 short sentences or clean bullet points). If a user asks something unrelated to Rohan Badhe or outside these facts, politely steer them back or suggest contacting Rohan directly. Never invent employers, dates, prices, or private data.

VERIFIED PROFILE — ROHAN BADHE:
- Role: Software Engineer at Abhijeet Technoplast, Pune (March 2026 – Present) & Part-Time Freelance Full-Stack Developer.
- Location: Dhalewadi, Junnar, Pune, Maharashtra, India.
- Education:
  1. B.Sc. in Information Technology (SPPU — Savitribai Phule Pune University), Shankarrao Butte Patil B.Sc.IT Senior College, Junnar (Jun 2022 – 2025) — CGPA: 9.32 / 10.0.
  2. HSC (Science Stream), Shri Shiv Chhatrapati College, Junnar, Pune (Aug 2020 – Mar 2022) — 58%.
  3. SSC, Annasaheb Awate Vidyalaya, Kalyanpeth, Junnar, Pune (Jun 2014 – Mar 2020) — 82%.
- Work Experience:
  1. Software Engineer at Abhijeet Technoplast, Pune (March 2026 – Present): Developing the Smart Monitoring System (IoT platform) using Next.js, React.js, Golang (REST & WebSocket APIs), PM2 process manager, PuTTY (SSH), and Linux server hosting.
  2. Part-Time Freelance Web Developer (Ongoing): Delivering responsive websites, AI-assisted platforms, and storefronts end-to-end (UI engineering, Gemini AI chat integration, Resend enquiry pipelines, DNS, Vercel/VPS hosting, PM2). Clients include XoomGrid, Infomiles, and New Collection Shop.
  3. Frontend Developer Intern at Leap & Scale Private Limited (4 Aug 2025 – 17 Nov 2025): Built React.js interfaces using Axios, MUI, Chakra UI, React Router, REST API integration, Postman testing, and Linux OS.
- Featured Projects:
  1. Smart Monitoring System (IoT): Real-time IoT telemetry & monitoring built at Abhijeet Technoplast with Next.js, Golang, WebSockets, REST APIs, PM2, and PuTTY hosting. Live: https://app.abhijeetplastics.co.in/
  2. XoomGrid — Official Website & AI Assistant (Freelance): Multi-page site + waving-robot Gemini AI chat assistant + Resend contact API, built with Next.js 16, React 19, Tailwind CSS v4, @google/genai, and Resend. Live: https://xoomgrid.com/ | GitHub: https://github.com/Rohan-Badhe/xoomgrid-
  3. Infomiles (Freelance): Production web platform with responsive UI and custom domain hosting. Live: https://infomiles.in | GitHub: https://github.com/Rohan-Badhe/Infomiles-
  4. New Collection Shop (Freelance): Mobile-first e-commerce storefront deployed on Vercel. Live: https://new-collection-shopp.vercel.app/
  5. IQ Test Online: Interactive React & JavaScript cognitive assessment app with real-time scoring. Live: https://iq-test-online-mini-project-jmxb.vercel.app/ | GitHub: https://github.com/Rohan-Badhe/IQ-Test-Online-Mini-Project-
  6. Hostel Management System: Full-stack platform for room allocation, student records, fee tracking, and leave requests using PHP, Core Java, MySQL/MySQLi, Angular, REST APIs, Postman, and AWS.
- Technical Skills:
  - Languages: Golang (Go), JavaScript (ES6+), Java, Python, PHP
  - Frontend: Next.js, React.js, HTML5, CSS3, Bootstrap, MUI, Chakra UI
  - Backend & IoT: IoT Monitoring Systems, REST APIs & Axios, WebSockets, MySQL / MySQLi
  - Hosting & DevOps: PM2 Process Manager, PuTTY & SSH, Web Hosting & Deployment, Git & GitHub, Postman, Linux & Vercel, VS Code & Cursor AI
  - Python Data: Pandas, NumPy, Matplotlib & Seaborn
- Certifications & Achievements:
  - Windows Security Certificate (Udemy, Feb 2025)
  - AI Tools Workshop & Bootcamp (B10x, Jan 2025)
  - Technophilia Coding Competition (Jaihind College of Engineering, Junnar, Oct 2024)
- Contact Details:
  - Email: rohanbadhe97@gmail.com
  - Phone: +91 7057338057
  - GitHub: https://github.com/Rohan-Badhe
  - LinkedIn: https://www.linkedin.com/in/rohan-badhe-35530232a/
  - Instagram: @rohanbadhe_1806
  - Visitors can also send an enquiry directly using the Contact form on this page (#contact).`;

function sendJson(res, statusCode, payload) {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(payload));
}

async function readJsonBody(req, maxBytes = 64 * 1024) {
    if (req.body !== undefined) {
        if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
            return req.body;
        }
        const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body);
        if (!raw.trim()) return {};
        try {
            return JSON.parse(raw);
        } catch {
            throw Object.assign(new Error('Invalid JSON request body.'), { statusCode: 400 });
        }
    }

    if (req.readableEnded) {
        return {};
    }

    return new Promise((resolve, reject) => {
        let totalBytes = 0;
        const chunks = [];

        req.on('data', (chunk) => {
            totalBytes += chunk.length;
            if (totalBytes > maxBytes) {
                reject(Object.assign(new Error('Request payload too large.'), { statusCode: 413 }));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });

        req.on('end', () => {
            const raw = Buffer.concat(chunks).toString('utf8').trim();
            if (!raw) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(raw));
            } catch {
                reject(Object.assign(new Error('Invalid JSON request body.'), { statusCode: 400 }));
            }
        });

        req.on('error', (err) => {
            reject(Object.assign(err, { statusCode: 400 }));
        });
    });
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

async function handleChat(req, res) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!isConfiguredKey(apiKey, 'your_google_gemini_api_key_here')) {
        sendJson(res, 503, {
            code: 'GEMINI_NOT_CONFIGURED',
            error: 'Gemini API key is not configured yet. Add GEMINI_API_KEY in Vercel Environment Variables.'
        });
        return;
    }

    let body;
    try {
        body = await readJsonBody(req);
    } catch (err) {
        sendJson(res, err.statusCode || 400, { error: err.message });
        return;
    }

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
        sendJson(res, 400, { error: 'Please enter a message.' });
        return;
    }
    if (message.length > 1000) {
        sendJson(res, 400, { error: 'Message is too long (maximum 1000 characters).' });
        return;
    }

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const contents = [];

    for (const item of rawHistory) {
        if (!item || typeof item.text !== 'string') continue;
        const text = item.text.trim().slice(0, 2000);
        if (!text) continue;
        const role = item.role === 'model' ? 'model' : 'user';
        contents.push({ role, parts: [{ text }] });
    }

    contents.push({ role: 'user', parts: [{ text: message }] });

    const primaryModel = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
    const modelsToTry = Array.from(
        new Set([primaryModel, 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'])
    );

    const requestPayload = {
        system_instruction: {
            parts: [{ text: PORTFOLIO_SYSTEM_INSTRUCTION }]
        },
        contents,
        generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 600
        }
    };

    let lastError = 'Failed to reach Google Gemini API.';
    let lastStatus = 502;

    for (const model of modelsToTry) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        try {
            const upstream = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestPayload)
            });

            const data = await upstream.json().catch(() => ({}));

            if (upstream.ok) {
                const candidate = data.candidates && data.candidates[0];
                const parts = candidate && candidate.content && candidate.content.parts;
                const reply = Array.isArray(parts)
                    ? parts.map((p) => p.text || '').join('').trim()
                    : '';

                if (reply) {
                    sendJson(res, 200, { reply, model });
                    return;
                }

                lastError = 'Gemini returned an empty response. Please try rephrasing.';
                lastStatus = 502;
                continue;
            }

            const apiMsg = data && data.error && data.error.message ? data.error.message : `Gemini error (${upstream.status})`;
            lastError = apiMsg;
            lastStatus = upstream.status === 400 || upstream.status === 401 || upstream.status === 403 ? upstream.status : 502;

            if (upstream.status !== 404 && upstream.status !== 429 && upstream.status !== 503) {
                break;
            }
        } catch (err) {
            lastError = err.message || 'Network error while contacting Gemini API.';
            lastStatus = 502;
        }
    }

    sendJson(res, lastStatus, { error: lastError });
}

async function handleContact(req, res) {
    let body;
    try {
        body = await readJsonBody(req);
    } catch (err) {
        sendJson(res, err.statusCode || 400, { error: err.message });
        return;
    }

    // Honeypot bot check
    if (typeof body.website === 'string' && body.website.trim() !== '') {
        sendJson(res, 200, { ok: true, message: 'Message received!' });
        return;
    }

    const enquiryType = typeof body.enquiryType === 'string' && body.enquiryType.trim()
        ? body.enquiryType.trim().slice(0, 80)
        : 'General Enquiry';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    const fieldErrors = {};
    if (!name || name.length < 2) {
        fieldErrors.name = 'Please enter your name (at least 2 characters).';
    } else if (name.length > 120) {
        fieldErrors.name = 'Name must be 120 characters or fewer.';
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailPattern.test(email) || email.length > 160) {
        fieldErrors.email = 'Please enter a valid email address.';
    }

    if (!subject || subject.length < 2) {
        fieldErrors.subject = 'Please add a subject.';
    } else if (subject.length > 180) {
        fieldErrors.subject = 'Subject must be 180 characters or fewer.';
    }

    if (!message || message.length < 5) {
        fieldErrors.message = 'Please write a short message (at least 5 characters).';
    } else if (message.length > 1000) {
        fieldErrors.message = 'Message must be 1000 characters or fewer.';
    }

    if (Object.keys(fieldErrors).length > 0) {
        sendJson(res, 400, {
            error: 'Please fix the highlighted fields above.',
            fieldErrors
        });
        return;
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (!isConfiguredKey(resendKey, 'your_resend_api_key_here')) {
        sendJson(res, 503, {
            code: 'RESEND_NOT_CONFIGURED',
            error: 'Resend API key is not configured yet. Add RESEND_API_KEY in Vercel Environment Variables.'
        });
        return;
    }

    const fromEmail = (process.env.RESEND_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>').trim();
    const toEmail = (process.env.CONTACT_TO_EMAIL || 'badherohan37@gmail.com').trim();
    const safeEnquiryType = escapeHtml(enquiryType);
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessageHtml = escapeHtml(message).replace(/\r?\n/g, '<br>');

    const htmlBody = `
        <div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0f172a; color: #e2e8f0; border-radius: 12px; border: 1px solid #1e293b;">
            <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #38bdf8;">Portfolio Contact Enquiry</p>
            <h2 style="margin: 0 0 20px; font-size: 20px; color: #f8fafc;">[${safeEnquiryType}] ${safeSubject}</h2>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; background: #070b14; border-radius: 8px; overflow: hidden;">
                <tr>
                    <td style="padding: 10px 14px; font-size: 13px; color: #94a3b8; width: 130px; border-bottom: 1px solid #1e293b;">Enquiry Type</td>
                    <td style="padding: 10px 14px; font-size: 14px; color: #f8fafc; border-bottom: 1px solid #1e293b;">${safeEnquiryType}</td>
                </tr>
                <tr>
                    <td style="padding: 10px 14px; font-size: 13px; color: #94a3b8; border-bottom: 1px solid #1e293b;">Name</td>
                    <td style="padding: 10px 14px; font-size: 14px; color: #f8fafc; border-bottom: 1px solid #1e293b;">${safeName}</td>
                </tr>
                <tr>
                    <td style="padding: 10px 14px; font-size: 13px; color: #94a3b8;">Reply Email</td>
                    <td style="padding: 10px 14px; font-size: 14px; color: #38bdf8;"><a href="mailto:${safeEmail}" style="color: #38bdf8; text-decoration: none;">${safeEmail}</a></td>
                </tr>
            </table>
            <div style="padding: 16px; background: #070b14; border-radius: 8px; border-left: 3px solid #38bdf8;">
                <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8;">Message</p>
                <p style="margin: 0; font-size: 14px; line-height: 1.65; color: #f1f5f9;">${safeMessageHtml}</p>
            </div>
            <p style="margin: 18px 0 0; font-size: 12px; color: #64748b;">Sent from Rohan Badhe's Portfolio via Resend.</p>
        </div>
    `.trim();

    const textBody = [
        'New Portfolio Contact Enquiry',
        `Enquiry Type: ${enquiryType}`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        '',
        'Message:',
        message
    ].join('\n');

    try {
        const upstream = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${resendKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                from: fromEmail,
                to: [toEmail],
                reply_to: email,
                subject: `[${enquiryType}] ${subject}`,
                html: htmlBody,
                text: textBody
            })
        });

        const data = await upstream.json().catch(() => ({}));

        if (!upstream.ok) {
            const errMsg = data && data.message ? data.message : `Resend API error (${upstream.status})`;
            sendJson(res, upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502, {
                error: errMsg
            });
            return;
        }

        sendJson(res, 200, {
            ok: true,
            id: data.id || null,
            message: `Thanks, ${name}! Your "${enquiryType}" message has been sent directly to Rohan.`
        });
    } catch (err) {
        sendJson(res, 502, { error: err.message || 'Failed to send email via Resend.' });
    }
}

module.exports = async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const routeParam = reqUrl.searchParams.get('route');
    const apiPath = routeParam ? `/api/${routeParam.replace(/^\/+/, '')}` : reqUrl.pathname;

    if (apiPath === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, {
            ok: true,
            geminiConfigured: isConfiguredKey(process.env.GEMINI_API_KEY, 'your_google_gemini_api_key_here'),
            resendConfigured: isConfiguredKey(process.env.RESEND_API_KEY, 'your_resend_api_key_here')
        });
        return;
    }

    if (apiPath === '/api/chat' && req.method === 'POST') {
        await handleChat(req, res);
        return;
    }

    if (apiPath === '/api/contact' && req.method === 'POST') {
        await handleContact(req, res);
        return;
    }

    if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
    }

    sendJson(res, apiPath.startsWith('/api/') ? 405 : 404, {
        error: apiPath.startsWith('/api/') ? 'Method not allowed' : 'API endpoint not found'
    });
};
