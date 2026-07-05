import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

export async function scrapeUrl(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });

  if (!res.ok) throw new Error(`Failed to fetch URL: ${res.status}`);

  const html = await res.text();
  const $ = cheerio.load(html);

  // Remove noise
  $('script, style, nav, footer, header, iframe, noscript').remove();

  const title =
    $('h1').first().text().trim() ||
    $('title').text().trim() ||
    'Untitled';

  const content =
    $('article').text() ||
    $('main').text() ||
    $('body').text();

  const cleaned = content
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8000); // cap for LLM

  if (cleaned.length < 100) throw new Error('Could not extract meaningful content from this URL.');

  return { title, content: cleaned };
}
