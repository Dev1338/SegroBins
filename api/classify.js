import { classifyWithRules, HF_CANDIDATES, categoryFromHfLabel } from '../lib/wasteClassification.mjs';

/**
 * Vercel serverless: zero-shot (BART-MNLI) when HF_TOKEN is set, else rule-based.
 * Set HF_TOKEN or HUGGING_FACE_HUB_TOKEN in the project environment.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let text = '';
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    text = String(body?.text ?? '').trim();
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  if (!text) {
    return res.status(400).json({ error: 'Missing text' });
  }

  const token = process.env.HF_TOKEN || process.env.HUGGING_FACE_HUB_TOKEN;

  if (token) {
    try {
      const response = await fetch(
        'https://api-inference.huggingface.co/models/facebook/bart-large-mnli',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: text,
            parameters: {
              candidate_labels: HF_CANDIDATES.map((c) => c.label),
            },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const labels = data?.labels;
        const scores = data?.scores;
        if (Array.isArray(labels) && labels.length > 0 && Array.isArray(scores)) {
          const category = categoryFromHfLabel(labels[0]);
          const raw = Number(scores[0]);
          const confidence = Number.isFinite(raw)
            ? Math.round(Math.min(99, Math.max(55, raw * 100)))
            : 82;
          return res.status(200).json({ category, confidence, source: 'hf' });
        }
      }
    } catch (err) {
      console.error('HF inference error:', err);
    }
  }

  const ruled = classifyWithRules(text);
  return res.status(200).json(ruled);
}
