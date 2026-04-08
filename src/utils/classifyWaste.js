import { classifyWithRules } from '../../lib/wasteClassification.mjs';

/**
 * Classify free-text waste description.
 * Uses /api/classify on Vercel when deployed (optional HF_TOKEN), otherwise local rules.
 * @param {string} text
 * @returns {Promise<{ category: string, confidence: number, source: string }>}
 */
export async function classifyWaste(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    return { category: 'GENERAL', confidence: 50, source: 'default' };
  }

  try {
    const res = await fetch('/api/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.category && ['ORGANIC', 'PLASTIC', 'METAL', 'GENERAL'].includes(data.category)) {
        return {
          category: data.category,
          confidence: Math.min(99, Math.max(50, Number(data.confidence) || 80)),
          source: data.source || 'api',
        };
      }
    }
  } catch {
    // No API route (e.g. plain Vite dev) or network error — use rules
  }

  return classifyWithRules(trimmed);
}
