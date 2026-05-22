// Vercel serverless function: POST /api/advise
// Receives hive + recent visits, returns Claude-generated advice.
// API key lives server-side only (set in Vercel env vars as ANTHROPIC_API_KEY).

export default async function handler(req, res) {
  // CORS for same-origin (Vercel handles this, but be explicit)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  try {
    const { hive, visits, health } = req.body || {};
    if (!hive || !visits) {
      return res.status(400).json({ error: 'Missing hive or visits in request body' });
    }

    // Build a tight, structured prompt — keep tokens low for cost & speed
    const visitSummary = (visits || []).slice(0, 5).map((v, i) => {
      const when = new Date(v.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const checks = v.checks ? Object.entries(v.checks)
        .filter(([k, val]) => val !== null && val !== undefined)
        .map(([k, val]) => `${k}=${val}`).join(', ') : '';
      return `Visit ${i + 1} (${when}, ${v.type}): "${v.note || '(no note)'}"${checks ? ` [checks: ${checks}]` : ''}`;
    }).join('\n');

    const signalSummary = health?.signals?.map(s => `${s.kind === 'good' ? '+' : s.kind === 'bad' ? '!' : '~'} ${s.text}`).join('; ') || 'none';

    const userPrompt = `Beekeeping context for hive "${hive.name}":
- Variety: ${hive.variety || 'unknown'}
- Established: ${hive.established || 'unknown'}
- Location: ${hive.location || 'unknown'}
- Queen status (per beekeeper): ${hive.queen || 'unknown'}
- Temperament (per beekeeper): ${hive.temperament || 'unknown'}
- Current month: ${new Date().toLocaleDateString('en-US', { month: 'long' })}
- Computed health score: ${health?.score ?? 'no data'} (${health?.label || ''})
- Signals: ${signalSummary}

Recent visits (newest first):
${visitSummary || '(no visits yet)'}

Give the beekeeper a brief, direct assessment and 2-4 specific next-move recommendations. Be honest — if data is incomplete, say so. Don't repeat obvious facts. Match the season. Output JSON only, with this shape:
{
  "assessment": "2-3 sentence honest read of the hive's current state",
  "recommendations": [
    {"priority": "high|medium|low", "action": "specific action", "why": "one sentence rationale", "when": "timeframe like 'within 7 days' or 'next visit'"}
  ],
  "concerns": ["short string for each thing the beekeeper should watch"]
}`;

    const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 800,
        system: `You are an experienced beekeeper advisor speaking to a fellow beekeeper. Be direct, specific, and honest. Match advice to season and the data given. Never invent facts. If the beekeeper hasn't collected enough information for a confident assessment, say so plainly and tell them what to check next. Output valid JSON only — no markdown, no preamble.`,
        messages: [{ role: 'user', content: userPrompt }]
      })
    });

    if (!claudeRes.ok) {
      const errText = await claudeRes.text();
      return res.status(claudeRes.status).json({ error: `Claude API error: ${errText.slice(0, 200)}` });
    }

    const claudeData = await claudeRes.json();
    const text = claudeData.content?.[0]?.text || '';

    // Parse JSON — strip any stray markdown fences just in case
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    let advice;
    try {
      advice = JSON.parse(cleaned);
    } catch (e) {
      return res.status(500).json({ error: 'Failed to parse Claude response as JSON', raw: text.slice(0, 500) });
    }

    return res.status(200).json({ advice, generatedAt: Date.now() });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Unknown error' });
  }
}
