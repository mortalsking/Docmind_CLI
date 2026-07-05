const SERVER = 'http://localhost:7700';

const captureBtn = document.getElementById('captureBtn');
const statusDot  = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const pageUrlEl  = document.getElementById('pageUrl');
const serverDot  = document.getElementById('serverDot');
const serverText = document.getElementById('serverText');
const statSaved  = document.getElementById('statSaved');
const statDue    = document.getElementById('statDue');
const statRet    = document.getElementById('statRet');

// ── Helpers ──────────────────────────────────────────────

function setStatus(type, text) {
  statusDot.className    = `status-dot ${type}`;
  statusText.className   = `status-text ${type}`;
  statusText.textContent = text;
}

// Determine if a URL can be scripted into
function isScriptable(url) {
  if (!url) return false;
  return url.startsWith('http://') || url.startsWith('https://');
}

// ── Server ping ───────────────────────────────────────────

async function pingServer() {
  try {
    const res  = await fetch(`${SERVER}/ping`, { signal: AbortSignal.timeout(3000) });
    const data = await res.json();
    if (data.status === 'ok') {
      serverDot.className    = 'server-dot online';
      serverText.textContent = 'server online :7700';
      return true;
    }
  } catch {
    // fall through
  }

  serverDot.className    = 'server-dot offline';
  serverText.textContent = 'server offline';
  captureBtn.disabled    = true;
  setStatus('error', 'Run: docmind serve');
  return false;
}

// ── Stats loader ──────────────────────────────────────────

async function loadStats() {
  try {
    const res  = await fetch(`${SERVER}/due-count`, { signal: AbortSignal.timeout(3000) });
    const data = await res.json();

    statSaved.textContent = data.total ?? '0';
    statDue.textContent   = data.due   ?? '0';
    statRet.textContent   = data.retention != null ? `${data.retention}%` : '0%';

    statDue.className = data.due > 0 ? 'stat-num red' : 'stat-num green';

    const r = data.retention ?? 0;
    statRet.className = r >= 70 ? 'stat-num green' : r >= 40 ? 'stat-num yellow' : 'stat-num red';
  } catch {
    statSaved.textContent = '—';
    statDue.textContent   = '—';
    statRet.textContent   = '—';
  }
}

// ── Init ──────────────────────────────────────────────────

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url   = tab?.url || '';

  // Show truncated URL
  const display = url.replace(/^https?:\/\//, '').slice(0, 42);
  pageUrlEl.textContent = display + (url.length > 42 ? '…' : '');

  // Disable capture on non-scriptable pages
  if (!isScriptable(url)) {
    captureBtn.disabled = true;
    setStatus('error', 'Cannot capture this page type');
    pageUrlEl.textContent = 'chrome:// pages cannot be captured';
  }

  const online = await pingServer();
  if (online) await loadStats();
}

// ── Capture ───────────────────────────────────────────────

captureBtn.addEventListener('click', async () => {
  captureBtn.disabled = true;
  setStatus('loading', 'Extracting content...');

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.id) {
      setStatus('error', 'No active tab found');
      captureBtn.disabled = false;
      return;
    }

    if (!isScriptable(tab.url)) {
      setStatus('error', 'Cannot capture this page type');
      captureBtn.disabled = false;
      return;
    }

    // Inject content extractor
    let result;
    try {
      [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const title =
            document.querySelector('h1')?.innerText?.trim() ||
            document.title?.trim() ||
            'Untitled';

          // Try increasingly broad selectors
          const el =
            document.querySelector('article') ||
            document.querySelector('[role="main"]') ||
            document.querySelector('main') ||
            document.querySelector('.content') ||
            document.querySelector('.post-body') ||
            document.querySelector('#content') ||
            document.body;

          const content = (el?.innerText || '').trim().slice(0, 8000);
          return { title, content };
        }
      });
    } catch (scriptErr) {
      setStatus('error', 'Cannot inject into this page');
      captureBtn.disabled = false;
      return;
    }

    const extracted = result?.result;

    if (!extracted?.content || extracted.content.length < 50) {
      setStatus('error', 'Page has no readable content');
      captureBtn.disabled = false;
      return;
    }

    setStatus('loading', 'Sending to Docmind...');

    const res = await fetch(`${SERVER}/capture`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url:     tab.url,
        title:   extracted.title,
        content: extracted.content,
      }),
      signal: AbortSignal.timeout(30000),   // 30s — LLM can be slow
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setStatus('error', err.error || `Server error ${res.status}`);
      captureBtn.disabled = false;
      return;
    }

    const data = await res.json();

    if (data.status === 'exists') {
      setStatus('exists', 'Already in knowledge base');
    } else if (data.status === 'ok') {
      setStatus('success', `Saved · ${data.questions} questions generated`);
      await loadStats();
    } else {
      setStatus('error', data.error || 'Something went wrong');
    }

  } catch (err) {
    if (err?.name === 'TimeoutError') {
      setStatus('error', 'Timed out — server too slow?');
    } else {
      setStatus('error', 'Make sure docmind serve is running');
    }
  } finally {
    captureBtn.disabled = false;
  }
});

init();
