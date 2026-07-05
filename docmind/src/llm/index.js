import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Always resolve .env from the project root (docmind/), not the shell CWD
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export async function generateQuestions(content) {
  const prompt = `You are a learning assistant. Given the article below, generate exactly 5 question-answer pairs that test understanding of the core concepts.

Return ONLY a valid JSON array. No explanation, no markdown, no backticks. Format:
[{"question": "...", "answer": "..."}]

Article:
${content.slice(0, 3000)}`;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5
    })
  });

  const data = await res.json();
  if (data.error) {
    throw new Error(`Groq API Error: ${data.error.message || JSON.stringify(data.error)}`);
  }
  const text = data.choices?.[0]?.message?.content;

  if (!text) throw new Error('Groq returned empty response.');

  try {
    return JSON.parse(text);
  } catch {
    // Try to extract JSON array if model added extra text
    const match = text.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Could not parse questions from LLM response.');
  }
}
