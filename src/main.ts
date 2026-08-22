import { callAigramAPI, type AigramResponse } from './shared/runtime/bridge';
import { waitForAigramIdentity } from './shared/runtime/identity-ready';
import './style.css';

type Profile = { head_url?: string };

const params = new URLSearchParams(location.search);
const baseline = params.get('baseline') === '1';
const zh = alteruLocalStorage.getItem('game_locale') !== 'en'
  && (alteruLocalStorage.getItem('game_locale') === 'zh' || navigator.language.toLowerCase().startsWith('zh'));

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main class="aa ${baseline ? 'aa--baseline' : 'aa--product'}">
    <iframe class="aa__stage" title="ASCII art generator"></iframe>
    <div class="aa__veil" aria-live="polite">
      <i aria-hidden="true"></i><span>${zh ? '字符正在聚拢' : 'GATHERING GLYPHS'}</span>
    </div>
    <header class="aa__title-lockup">
      <span>[04·04] :: PORTRAIT SIGNAL</span>
      <h1><b>ASCII</b><b>AURA</b></h1>
    </header>
    <div class="aa__ghost" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d="M9 11.24V7.5a1.5 1.5 0 0 1 3 0v2.74-5.74a1.5 1.5 0 0 1 3 0v5.74-4.74a1.5 1.5 0 0 1 3 0v5.15c.32-.1.66-.15 1-.15a3 3 0 0 1 3 3v1.9c0 4.75-3.85 8.6-8.6 8.6h-.76a7.6 7.6 0 0 1-5.38-2.23L2.6 17.11a1.75 1.75 0 0 1 2.47-2.48L9 18.55V11.24Z"/></svg>
    </div>
    <div class="aa__progress" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <p class="aa__error" role="alert">${zh ? '字符场暂时无法生成' : 'THE GLYPHS COULD NOT FORM'}</p>
  </main>
`;

const root = document.querySelector<HTMLElement>('.aa')!;
const frame = document.querySelector<HTMLIFrameElement>('.aa__stage')!;
const veil = document.querySelector<HTMLElement>('.aa__veil')!;
const ghost = document.querySelector<HTMLElement>('.aa__ghost')!;
const error = document.querySelector<HTMLElement>('.aa__error')!;
const marks = Array.from(document.querySelectorAll<HTMLElement>('.aa__progress i'));
let doc: Document | null = null;
let art: HTMLElement | null = null;
let algorithm: HTMLSelectElement | null = null;
let ghostTimer = 0;
let resetTimer = 0;
let startX = 0;
let lastStepX = 0;
let moved = false;
let audio: AudioContext | null = null;
const visited = new Set<string>();
const algorithms = ['floyd', 'atkinson', 'noise', 'ordered'];
const profileTimeoutMs = 4000;
const avatarContrast = 72;

const productCss = `
  html, body, .layout, .main-content { width: 100%; height: 100%; overflow: hidden; }
  body.ve-product .sidebar { display: none; }
  body.ve-product .main-content {
    margin: 0;
    padding: 0;
    display: grid;
    place-items: center;
    touch-action: none;
  }
  body.ve-product #ascii-art {
    margin: 0;
    padding: 0;
    max-width: none;
    font-size: 5px;
    line-height: 5px;
    transform-origin: center;
    transition: opacity 160ms ease, filter 260ms ease, color 260ms ease, background 260ms ease;
  }
  body.ve-product button { display: none; }
  body.ve-pulse #ascii-art { opacity: .58; }
  body.ve-complete, body.ve-complete .main-content, body.ve-complete #ascii-art {
    color: #050505 !important;
    background: #f5f5f2 !important;
  }
  body.ve-complete #ascii-art {
    filter: contrast(1.35);
  }
  @media (max-width: 340px) {
    body.ve-product #ascii-art {
      font-size: 4.7px;
      line-height: 4.7px;
      transform: translateY(58px);
    }
  }
`;

function tone(index: number, complete = false): void {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = complete ? 'sawtooth' : 'triangle';
    const base = complete ? 90 : 130 * [1, 1.12, 1.25, 1.5][index];
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(complete ? 440 : base * 2, now + (complete ? .3 : .065));
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(complete ? .011 : .006, now + .01);
    gain.gain.exponentialRampToValueAtTime(.0001, now + (complete ? .3 : .065));
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + (complete ? .31 : .075));
  } catch {
    // Character regeneration remains immediate.
  }
}

function renderProgress(): void {
  marks.forEach((mark, index) => mark.classList.toggle('is-lit', index < visited.size));
}

function complete(): void {
  if (!doc) return;
  window.clearTimeout(resetTimer);
  doc.body.classList.add('ve-complete');
  root.classList.add('is-complete');
  tone(0, true);
  window.setTimeout(() => {
    doc?.body.classList.remove('ve-complete');
    root.classList.remove('is-complete');
  }, 1600);
  resetTimer = window.setTimeout(() => {
    visited.clear();
    renderProgress();
  }, 5000);
}

function cycleAlgorithm(count = true): void {
  if (!algorithm || !doc) return;
  const current = algorithms.indexOf(algorithm.value);
  const next = (current + 1) % algorithms.length;
  algorithm.value = algorithms[next];
  algorithm.dispatchEvent(new Event('change', { bubbles: true }));
  doc.body.classList.remove('ve-pulse');
  void doc.body.offsetWidth;
  doc.body.classList.add('ve-pulse');
  window.setTimeout(() => doc?.body.classList.remove('ve-pulse'), 180);
  if (count) {
    visited.add(algorithm.value);
    renderProgress();
    tone(next);
    if (visited.size === 4) complete();
  }
}

function scheduleGhost(): void {
  if (baseline) return;
  window.clearTimeout(ghostTimer);
  ghostTimer = window.setTimeout(() => {
    ghost.classList.remove('is-showing');
    void ghost.offsetWidth;
    ghost.classList.add('is-showing');
    window.setTimeout(() => cycleAlgorithm(false), 620);
    window.setTimeout(() => ghost.classList.remove('is-showing'), 1550);
  }, 3200);
}

function imageMime(url: string, responseType: string): string {
  if (responseType.startsWith('image/')) return responseType;
  const pathname = new URL(url, location.href).pathname.toLowerCase();
  if (pathname.endsWith('.webp')) return 'image/webp';
  if (pathname.endsWith('.png')) return 'image/png';
  if (pathname.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

function waitForAvatarRender(): Promise<boolean> {
  const target = frame.contentWindow;
  if (!target) return Promise.resolve(false);
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      target.removeEventListener('ascii-source-rendered', onRendered);
      resolve(false);
    }, 1800);
    const onRendered = (event: Event): void => {
      if ((event as CustomEvent<{ source?: string }>).detail?.source !== 'upload') return;
      window.clearTimeout(timer);
      target.removeEventListener('ascii-source-rendered', onRendered);
      resolve(true);
    };
    target.addEventListener('ascii-source-rendered', onRendered);
  });
}

async function injectAvatar(upload: HTMLInputElement): Promise<boolean> {
  let url = params.get('avatar_url') || '';
  try {
    const telegramId = url ? null : await waitForAigramIdentity();
    if (!url && telegramId) {
      const profile = await Promise.race([
        callAigramAPI<AigramResponse<Profile>>(
          `/note/telegram/user/get/info/by/telegram_id?telegram_id=${encodeURIComponent(telegramId)}`,
        ),
        new Promise<never>((_, reject) => {
          window.setTimeout(() => reject(new Error('profile timeout')), profileTimeoutMs);
        }),
      ]);
      url = profile?.data?.head_url || '';
    }
    if (!url) return false;
    const response = await fetch(url, {
      mode: 'cors',
      credentials: 'omit',
      cache: 'force-cache',
    });
    if (!response.ok) throw new Error(`avatar ${response.status}`);
    const type = imageMime(url, response.headers.get('content-type') || '');
    const file = new File([await response.arrayBuffer()], `avatar.${type.split('/')[1]}`, { type });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    upload.files = transfer.files;
    const rendered = waitForAvatarRender();
    upload.dispatchEvent(new Event('change', { bubbles: true }));
    if (!await rendered) throw new Error('avatar decode timeout');
    root.classList.add('is-personalized');
    return true;
  } catch (cause) {
    console.warn('Avatar fallback retained', cause);
    return false;
  }
}

frame.addEventListener('load', async () => {
  try {
    doc = frame.contentDocument;
    if (!doc) throw new Error('Missing same-origin frame document');
    art = doc.querySelector<HTMLElement>('#ascii-art');
    algorithm = doc.querySelector<HTMLSelectElement>('#ditherAlgorithm');
    const width = doc.querySelector<HTMLInputElement>('#asciiWidth');
    const contrast = doc.querySelector<HTMLInputElement>('#contrast');
    const upload = doc.querySelector<HTMLInputElement>('#upload');
    if (!art || !algorithm || !width || !contrast || !upload) throw new Error('Missing original ASCII controls');
    if (!baseline) {
      const style = doc.createElement('style');
      style.dataset.productLayer = 'ascii-aura';
      style.textContent = productCss;
      doc.head.append(style);
      doc.body.classList.add('ve-product');
      width.value = String(Math.max(58, Math.min(78, Math.floor(innerWidth / 5))));
      width.dispatchEvent(new Event('input', { bubbles: true }));
      // The upstream generator reads this value before dithering and glyph mapping.
      // Raising contrast here preserves detail better than filtering the finished text.
      contrast.value = String(avatarContrast);
      art.addEventListener('pointerdown', (event) => {
        startX = lastStepX = event.clientX;
        moved = false;
        art?.setPointerCapture(event.pointerId);
        window.clearTimeout(ghostTimer);
      });
      art.addEventListener('pointermove', (event) => {
        if (!art?.hasPointerCapture(event.pointerId)) return;
        if (Math.abs(event.clientX - lastStepX) < 42) return;
        lastStepX = event.clientX;
        moved = true;
        cycleAlgorithm();
      });
      art.addEventListener('pointerup', (event) => {
        if (!moved && Math.abs(event.clientX - startX) < 12) cycleAlgorithm();
        art?.releasePointerCapture(event.pointerId);
        scheduleGhost();
      });
      await injectAvatar(upload);
    }
    window.setTimeout(() => {
      veil.classList.add('is-gone');
      scheduleGhost();
    }, baseline ? 520 : 240);
  } catch (cause) {
    console.error(cause);
    veil.classList.add('is-gone');
    error.classList.add('is-visible');
  }
});

const observer = new IntersectionObserver((entries) => {
  if (entries[0]?.intersectionRatio >= .08 && !frame.src) {
    frame.src = './upstream/original.html';
  }
}, { threshold: [.08] });
observer.observe(root);

window.addEventListener('pagehide', () => {
  window.clearTimeout(ghostTimer);
  window.clearTimeout(resetTimer);
  observer.disconnect();
  frame.src = 'about:blank';
}, { once: true });
