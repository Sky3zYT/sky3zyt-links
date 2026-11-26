const shareButton = document.getElementById('share');
const toast = document.getElementById('toast');
let toastTimeout;

function showMessage(message) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 3500);
}

shareButton.addEventListener('click', async () => {
  const url = new URL(window.location.href);
  url.hash = '';
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Sky3zYT | כל הקישורים שלי', url: url.href });
      return;
    }
    await navigator.clipboard.writeText(url.href);
    showMessage('הקישור הועתק. נתראה בשידור!');
  } catch (error) {
    if (error.name !== 'AbortError') showMessage('אפשר להעתיק את הקישור משורת הכתובת');
  }
});

document.getElementById('year').textContent = new Date().getFullYear();

async function loadVisitorCount() {
  const counter = document.querySelector('.visitor-count');
  let visitorId = null;
  try {
    const stored = localStorage.getItem('sky3zyt-visitor-id');
    visitorId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(stored || '')
      ? stored
      : crypto.randomUUID();
    localStorage.setItem('sky3zyt-visitor-id', visitorId);
  } catch {
    visitorId = null;
  }
  try {
    const response = await fetch('https://sky3zyt-red-links.bladedberet32.chatgpt.site/api/visitors', {
      method: visitorId ? 'POST' : 'GET',
      headers: visitorId ? { 'Content-Type': 'application/json' } : undefined,
      body: visitorId ? JSON.stringify({ visitorId }) : undefined,
      credentials: 'omit',
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Visitor count unavailable');
    const data = await response.json();
    if (!Number.isSafeInteger(data.count) || data.count < 0) throw new Error('Invalid count');
    counter.textContent = data.count === 1 ? 'מבקר אחד באתר' : `${new Intl.NumberFormat('he-IL').format(data.count)} מבקרים באתר`;
  } catch {
    counter.textContent = 'מונה המבקרים לא זמין כרגע';
  }
}

void loadVisitorCount();
