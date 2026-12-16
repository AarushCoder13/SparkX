// SparkX NEXUS Chrome Extension — Cross-Site Kind Typing & Video Context Guard
const BAD_PHRASES = [
  [/\bshut up\b/gi, 'please give me a moment'],
  [/\bi hate you\b/gi, 'I am feeling really frustrated right now'],
  [/\b(stupid|idiot|moron|loser|pathetic|useless|dumb|jerk)\b/gi, 'unhelpful'],
  [/\b(fuck|fucking|shit|bitch|asshole|wtf)\b/gi, ''],
];

const VIDEO_RISK_REGEX = /\b(violence|gore|fight|scam|18\+|nsfw|hate|bullying|self[- ]harm|prank gone wrong)\b/i;

function cleanText(text) {
  let out = text;
  let changed = false;
  for (const [rx, rep] of BAD_PHRASES) {
    if (rx.test(out)) {
      out = out.replace(rx, rep);
      changed = true;
    }
  }
  return { out: out.replace(/\s{2,}/g, ' ').trim(), changed };
}

// 1. Intercept Enter / blur on text inputs & contenteditable boxes (Facebook, Insta, etc.)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.shiftKey) return;
  const target = e.target;
  if (!target) return;

  const isInput =
    target.tagName === 'TEXTAREA' ||
    (target.tagName === 'INPUT' && /text|search/i.test(target.type)) ||
    target.isContentEditable;

  if (!isInput) return;

  const raw = target.isContentEditable ? target.innerText : target.value;
  if (!raw || raw.trim().length < 3) return;

  const { out, changed } = cleanText(raw);
  if (changed) {
    e.preventDefault();
    e.stopPropagation();
    if (target.isContentEditable) {
      target.innerText = out;
    } else {
      target.value = out;
    }
    alert('NEXUS rewrote harsh words into kinder phrasing. Press Enter again to send.');
  }
}, true);

// 2. Scan visible <video> elements and block if risky title/context is detected
function scanVideos() {
  const videos = document.querySelectorAll('video:not([data-nexus-checked])');
  for (const video of videos) {
    video.setAttribute('data-nexus-checked', '1');
    const contextText =
      (video.getAttribute('aria-label') || '') +
      ' ' +
      (video.closest('article, ytd-watch-flexy, div')?.innerText?.slice(0, 260) || '');

    if (VIDEO_RISK_REGEX.test(contextText)) {
      video.pause();
      const wrapper = video.parentElement;
      if (!wrapper) continue;
      wrapper.style.position = 'relative';

      const overlay = document.createElement('div');
      overlay.style.cssText =
        'position:absolute;inset:0;background:rgba(15,23,42,0.9);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;z-index:9999;text-align:center;font-family:sans-serif;border-radius:12px;';
      overlay.innerHTML = `
        <strong style="font-size:15px;color:#FBBF24;">Bad Context Detected in Video</strong>
        <span style="font-size:12px;opacity:0.9;">NEXUS paused this video to protect your wellbeing.</span>
        <div style="display:flex;gap:8px;">
          <button data-act="skip" style="padding:8px 14px;border-radius:999px;border:none;background:#185A67;color:#fff;font-weight:700;cursor:pointer;">Skip Video</button>
          <button data-act="watch" style="padding:8px 14px;border-radius:999px;border:none;background:#475569;color:#fff;font-weight:700;cursor:pointer;">Watch Anyway</button>
        </div>
      `;
      overlay.querySelector('[data-act="skip"]').onclick = () => {
        video.pause();
        overlay.innerHTML = '<strong>Video Skipped</strong>';
      };
      overlay.querySelector('[data-act="watch"]').onclick = () => {
        overlay.remove();
        video.play().catch(() => {});
      };
      wrapper.appendChild(overlay);
    }
  }
}

setInterval(scanVideos, 2500);
