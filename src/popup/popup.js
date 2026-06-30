import { CONFIG } from '../content/config.js';

const ICON_REPO  = `<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2 1h8a1 1 0 011 1v8a1 1 0 01-1 1H2a1 1 0 01-1-1V2a1 1 0 011-1zm1 2v6h6V3H3zm1 1h4v1H4V4zm0 2h4v1H4V6z"/></svg>`;
const ICON_BOARD = `<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="0" y="0" width="3.2" height="12" rx="0.7"/><rect x="4.4" y="0" width="3.2" height="8" rx="0.7"/><rect x="8.8" y="0" width="3.2" height="10" rx="0.7"/></svg>`;
const ICON_PROD  = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2H2a1 1 0 00-1 1v7a1 1 0 001 1h7a1 1 0 001-1V7"/><path d="M8 1h3v3M11 1L6 6"/></svg>`;

const projectsEl = document.getElementById('projects');
const panelEl    = document.getElementById('panel');
const globalsEl  = document.getElementById('globals');

// ── State ─────────────────────────────────────────────────────────────────────

let zone       = 'projects'; // 'projects' | 'panel' | 'globals'
let projectIdx = 0;
let panelIdx   = 0;
let globalIdx  = 0;
let openIdx    = -1;

const projectBtns = [];
const globalBtns  = [];
let   panelBtns   = [];

// ── Helpers ───────────────────────────────────────────────────────────────────

function openTab(url) {
  if (!url) return;
  chrome.tabs.create({ url });
  window.close();
}

function projectActions(proj) {
  const out = [];
  if (proj.repoA?.url) out.push({ label: proj.repoA.label, url: proj.repoA.url, icon: ICON_REPO });
  if (proj.repoB?.url) out.push({ label: proj.repoB.label, url: proj.repoB.url, icon: ICON_REPO });
  if (proj.board)      out.push({ label: 'Board',           url: proj.board,     icon: ICON_BOARD });
  if (proj.prod)       out.push({ label: 'Produção',        url: proj.prod,      icon: ICON_PROD });
  return out;
}

// ── Focus ─────────────────────────────────────────────────────────────────────

function focusProject(idx) {
  projectBtns[projectIdx]?.classList.remove('focused');
  projectIdx = Math.max(0, Math.min(idx, projectBtns.length - 1));
  projectBtns[projectIdx]?.classList.add('focused');
}

function focusPanel(idx) {
  panelBtns[panelIdx]?.classList.remove('focused');
  panelIdx = Math.max(0, Math.min(idx, panelBtns.length - 1));
  panelBtns[panelIdx]?.classList.add('focused');
}

function focusGlobal(idx) {
  globalBtns[globalIdx]?.classList.remove('focused');
  globalIdx = Math.max(0, Math.min(idx, globalBtns.length - 1));
  globalBtns[globalIdx]?.classList.add('focused');
}

// ── Panel ─────────────────────────────────────────────────────────────────────

function togglePanel(idx) {
  projectBtns[openIdx]?.classList.remove('selected');

  if (openIdx === idx) {
    openIdx = -1;
    panelEl.classList.remove('open');
    panelEl.innerHTML = '';
    panelBtns = [];
    return;
  }

  openIdx = idx;
  projectBtns[idx].classList.add('selected');

  const proj    = CONFIG.projects[idx];
  const actions = projectActions(proj);

  panelEl.innerHTML = '';
  panelBtns = [];

  const inner   = document.createElement('div');
  inner.className = 'panel-inner';

  const title   = document.createElement('div');
  title.className = 'panel-title';
  title.textContent = proj.label;
  inner.appendChild(title);

  const row = document.createElement('div');
  row.className = 'panel-actions';

  if (!actions.length) {
    const msg = document.createElement('span');
    msg.className = 'panel-empty';
    msg.textContent = 'Sem URLs configuradas';
    row.appendChild(msg);
  } else {
    actions.forEach((action, i) => {
      const btn = document.createElement('button');
      btn.className = 'action-btn';
      btn.innerHTML = `${action.icon}<span>${action.label}</span>`;
      btn.addEventListener('click', () => openTab(action.url));
      btn.addEventListener('mouseenter', () => { zone = 'panel'; focusPanel(i); });
      row.appendChild(btn);
      panelBtns.push(btn);
    });
  }

  inner.appendChild(row);
  panelEl.appendChild(inner);
  panelEl.classList.add('open');
}

// ── Build projects ────────────────────────────────────────────────────────────

CONFIG.projects.forEach((proj, i) => {
  const btn = document.createElement('button');
  btn.className = 'project-logo';
  btn.style.setProperty('--bg', proj.color);
  btn.title = proj.label;

  const iconEl = proj.icon.startsWith('http')
    ? Object.assign(document.createElement('img'), { src: proj.icon, alt: proj.label, className: 'project-img' })
    : Object.assign(document.createElement('span'), { textContent: proj.icon, style: 'font-size:26px' });

  btn.append(iconEl);
  btn.addEventListener('click',       () => { zone = 'projects'; focusProject(i); togglePanel(i); });
  btn.addEventListener('mouseenter',  () => { zone = 'projects'; focusProject(i); });

  projectsEl.appendChild(btn);
  projectBtns.push(btn);
});

// ── Build globals ─────────────────────────────────────────────────────────────

CONFIG.globalLinks.forEach((link, i) => {
  const btn = document.createElement('button');
  btn.className = 'global-link';

  const labelEl = document.createElement('span');
  labelEl.textContent = link.label;

  btn.append(labelEl);
  btn.addEventListener('click',      () => openTab(link.url));
  btn.addEventListener('mouseenter', () => { zone = 'globals'; focusGlobal(i); });

  globalsEl.appendChild(btn);
  globalBtns.push(btn);
});

// ── Keyboard navigation ───────────────────────────────────────────────────────

document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      if (zone === 'projects') focusProject(projectIdx - 1);
      else if (zone === 'panel') focusPanel(panelIdx - 1);
      break;

    case 'ArrowRight':
      e.preventDefault();
      if (zone === 'projects') focusProject(projectIdx + 1);
      else if (zone === 'panel') focusPanel(panelIdx + 1);
      break;

    case 'ArrowDown':
      e.preventDefault();
      if (zone === 'projects') {
        if (openIdx >= 0 && panelBtns.length) { zone = 'panel';   focusPanel(0); }
        else                                   { zone = 'globals'; focusGlobal(0); }
      } else if (zone === 'panel') {
        zone = 'globals'; focusGlobal(0);
      } else {
        focusGlobal(globalIdx + 1);
      }
      break;

    case 'ArrowUp':
      e.preventDefault();
      if (zone === 'globals') {
        if (globalIdx === 0) {
          if (openIdx >= 0 && panelBtns.length) { zone = 'panel';    focusPanel(panelBtns.length - 1); }
          else                                   { zone = 'projects'; }
        } else {
          focusGlobal(globalIdx - 1);
        }
      } else if (zone === 'panel') {
        zone = 'projects';
      }
      break;

    case 'Enter':
    case ' ':
      e.preventDefault();
      if (zone === 'projects') togglePanel(projectIdx);
      else if (zone === 'panel')   panelBtns[panelIdx]?.click();
      else if (zone === 'globals') globalBtns[globalIdx]?.click();
      break;

    case 'Escape':
      e.preventDefault();
      if (openIdx >= 0) { togglePanel(openIdx); zone = 'projects'; }
      break;
  }
});

// Initial state
focusProject(0);
