import env from '../../config/env.js';
import { CATEGORIES, DEPARTMENT_CATEGORY_MAP, SEVERITIES } from '../../utils/constants.js';

const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

function parseJsonSafe(rawText) {
  if (!rawText) return null;
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function callGemini({ parts, temperature = 0.2 }) {
  const model = env.aiModel || 'gemini-2.5-flash';
  const url = `${GEMINI_ENDPOINT}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.aiApiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const text =
    data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
  return text;
}

export async function geminiAnalyzeComplaint({
  description = '',
  title = '',
  area = '',
  imageBase64 = null,
  imageMimeType = 'image/jpeg',
}) {
  const systemPrompt = `You are a civic triage assistant for an Indian municipal platform (Nagar Drishti).
Analyze the civic complaint text (which may be in English, Hindi, or Hinglish) and optional image.
SAFETY RULES:
- Never identify people or faces in images.
- Never infer sensitive personal attributes.
- Never accuse any individual.
- Base findings strictly on visible infrastructure/sanitation conditions and provided text.
- Severity is only a recommendation for human officers.

Return ONLY valid JSON matching this exact schema:
{
  "category": "one of: garbage, pothole, water_leakage, streetlight, drainage, open_manhole, waterlogging, other",
  "title": "concise neutral title in English (max 100 chars)",
  "summary": "1-2 sentence neutral summary",
  "severity": "one of: low, medium, high, critical",
  "confidence": 0.0 to 1.0 number,
  "suggested_department": "one of: Sanitation Department, Road Maintenance Department, Water Supply Department, Electrical Department, Drainage Department, Sewerage Department",
  "reasoning": "concise factual justification",
  "recommended_action": "actionable municipal inspection or repair step",
  "requires_human_review": true
}

Complaint Title: ${title || '(none provided)'}
Complaint Description: ${description || '(none provided)'}
Area/Locality: ${area || 'Varanasi'}`;

  const parts = [{ text: systemPrompt }];
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: imageMimeType,
        data: imageBase64,
      },
    });
  }

  const raw = await callGemini({ parts, temperature: 0.15 });
  const parsed = parseJsonSafe(raw);
  if (!parsed) {
    throw new Error('Gemini returned non-JSON response for complaint analysis');
  }

  const category = CATEGORIES.includes(parsed.category) ? parsed.category : 'other';
  const severity = SEVERITIES.includes(parsed.severity) ? parsed.severity : 'medium';

  return {
    category,
    title: String(parsed.title || title || 'Civic issue reported').slice(0, 140),
    summary: String(parsed.summary || description || '').slice(0, 300),
    severity,
    confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0.75)),
    suggested_department:
      parsed.suggested_department ||
      DEPARTMENT_CATEGORY_MAP[category] ||
      'Sanitation Department',
    reasoning: String(parsed.reasoning || 'Analyzed from complaint inputs.'),
    recommended_action: String(
      parsed.recommended_action || 'Site inspection by municipal field team'
    ),
    requires_human_review: true,
    provider: 'gemini',
    isDemo: false,
  };
}

export async function geminiVerifyResolution({
  title = '',
  description = '',
  category = 'other',
  notes = '',
  originalImageBase64 = null,
  originalMimeType = 'image/jpeg',
  resolutionImageBase64 = null,
  resolutionMimeType = 'image/jpeg',
}) {
  const prompt = `You are a civic resolution verification assistant for Nagar Drishti.
Compare the original civic complaint (and original photo if provided) against the officer's resolution photo and notes.
Never identify people. Assess strictly whether the physical civic issue appears resolved.

Return ONLY valid JSON:
{
  "verdict": "one of: likely_resolved, partially_resolved, not_resolved, uncertain",
  "explanation": "short factual explanation (max 250 chars)",
  "confidence": 0.0 to 1.0 number
}

Category: ${category}
Title: ${title}
Description: ${description}
Officer Resolution Notes: ${notes || '(none)'}`;

  const parts = [{ text: prompt }];
  if (originalImageBase64) {
    parts.push({ text: 'Original complaint image:' });
    parts.push({
      inlineData: { mimeType: originalMimeType, data: originalImageBase64 },
    });
  }
  if (resolutionImageBase64) {
    parts.push({ text: 'Resolution evidence image:' });
    parts.push({
      inlineData: { mimeType: resolutionMimeType, data: resolutionImageBase64 },
    });
  }

  const raw = await callGemini({ parts, temperature: 0.1 });
  const parsed = parseJsonSafe(raw);
  if (!parsed) {
    throw new Error('Gemini returned non-JSON response for resolution verification');
  }

  const validVerdicts = [
    'likely_resolved',
    'partially_resolved',
    'not_resolved',
    'uncertain',
  ];
  return {
    verdict: validVerdicts.includes(parsed.verdict) ? parsed.verdict : 'uncertain',
    explanation: String(
      parsed.explanation || 'AI verification completed; human confirmation required.'
    ),
    confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0.7)),
    requiresHumanConfirmation: true,
    provider: 'gemini',
    isDemo: false,
  };
}

export async function geminiChat({ message, contextSummary }) {
  const prompt = `You are Nagar Drishti Civic Assistant for an Indian municipal civic action portal (demo city: Varanasi).
Answer clearly, concisely, and accurately using ONLY the provided application context.
Never invent complaint statuses or leak private citizen info. If a user asks about a complaint they are not authorized to view, explain politely that they must sign in as the complaint owner or assigned staff.

Application Context:
${contextSummary}

User Question: ${message}`;

  const text = await callGemini({ parts: [{ text: prompt }], temperature: 0.3 });
  return {
    reply: text.trim(),
    provider: 'gemini',
    isDemo: false,
  };
}
