document.getElementById('capture').addEventListener('click', async () => {
  const status = document.getElementById('status');
  status.textContent = '⏳ Capturing...';
  status.className = '';

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  const [result] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const title = document.querySelector('h1')?.innerText || document.title;
      const article = document.querySelector('article') ||
                      document.querySelector('main') ||
                      document.body;
      const content = article.innerText.slice(0, 8000);
      return { title, content };
    }
  });

  try {
    const res = await fetch('http://localhost:7700/capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: tab.url,
        title: result.result.title,
        content: result.result.content
      })
    });

    const data = await res.json();

    if (data.status === 'exists') {
      status.textContent = '⚠ Already in knowledge base';
    } else {
      status.textContent = `✅ Saved! ${data.questions} questions generated`;
    }
  } catch {
    status.textContent = '❌ Start docmind serve first';
    status.className = 'error';
  }
});
