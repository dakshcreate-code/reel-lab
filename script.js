// ---------- Storage ----------
const STORE_KEY = 'reel-lab-data-v1';

function loadData() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { ideas: [], hooks: [] };
}
function saveData() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

let state = loadData();

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---------- Toast ----------
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

// ---------- Confetti ----------
function burstConfetti() {
  const colors = ['#ff2d78', '#7c5cff', '#00e0b8', '#ffb02d'];
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement('div');
    const size = 6 + Math.random() * 6;
    piece.style.cssText = `
      position:fixed; z-index:3000; pointer-events:none;
      left:${Math.random() * 100}vw; top:-20px;
      width:${size}px; height:${size * 0.4}px;
      background:${colors[i % colors.length]};
      opacity:0.9; border-radius:2px;
      transform:rotate(${Math.random() * 360}deg);
    `;
    document.body.appendChild(piece);
    const duration = 1400 + Math.random() * 900;
    const drift = (Math.random() - 0.5) * 200;
    piece.animate([
      { transform: piece.style.transform, top: '-20px', opacity: 1 },
      { transform: `rotate(${Math.random() * 720}deg) translateX(${drift}px)`, top: '100vh', opacity: 0 }
    ], { duration, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => piece.remove();
  }
}

// ---------- Tabs ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'dashboard') renderDashboard();
    if (btn.dataset.tab === 'ideas') renderBoard();
    if (btn.dataset.tab === 'calendar') renderCalendar();
    if (btn.dataset.tab === 'hooks') renderHooks();
  });
});

// ---------- Idea Modal ----------
const ideaModalOverlay = document.getElementById('ideaModalOverlay');
const ideaModalTitle = document.getElementById('ideaModalTitle');
const ideaId = document.getElementById('ideaId');
const ideaTitleInput = document.getElementById('ideaTitleInput');
const ideaCategoryInput = document.getElementById('ideaCategoryInput');
const ideaFaceInput = document.getElementById('ideaFaceInput');
const ideaStatusInput = document.getElementById('ideaStatusInput');
const ideaDateInput = document.getElementById('ideaDateInput');
const ideaNotesInput = document.getElementById('ideaNotesInput');
const deleteIdeaBtn = document.getElementById('deleteIdeaBtn');

function openIdeaModal(idea) {
  if (idea) {
    ideaModalTitle.textContent = 'Edit Idea';
    ideaId.value = idea.id;
    ideaTitleInput.value = idea.title;
    ideaCategoryInput.value = idea.category;
    ideaFaceInput.value = idea.face;
    ideaStatusInput.value = idea.status;
    ideaDateInput.value = idea.date || '';
    ideaNotesInput.value = idea.notes || '';
    deleteIdeaBtn.style.display = 'inline-block';
  } else {
    ideaModalTitle.textContent = 'New Idea';
    ideaId.value = '';
    ideaTitleInput.value = '';
    ideaCategoryInput.value = 'AI Tips';
    ideaFaceInput.value = 'No Face';
    ideaStatusInput.value = 'Idea';
    ideaDateInput.value = '';
    ideaNotesInput.value = '';
    deleteIdeaBtn.style.display = 'none';
  }
  ideaModalOverlay.classList.add('active');
  ideaTitleInput.focus();
}
function closeIdeaModal() { ideaModalOverlay.classList.remove('active'); }

document.getElementById('openAddIdea').addEventListener('click', () => openIdeaModal(null));
document.getElementById('cancelIdeaBtn').addEventListener('click', closeIdeaModal);
ideaModalOverlay.addEventListener('click', e => { if (e.target === ideaModalOverlay) closeIdeaModal(); });

document.getElementById('saveIdeaBtn').addEventListener('click', () => {
  const title = ideaTitleInput.value.trim();
  if (!title) { ideaTitleInput.focus(); return; }
  const data = {
    title,
    category: ideaCategoryInput.value,
    face: ideaFaceInput.value,
    status: ideaStatusInput.value,
    date: ideaDateInput.value,
    notes: ideaNotesInput.value.trim(),
  };
  const wasPosted = ideaId.value && state.ideas.find(i => i.id === ideaId.value)?.status === 'Posted';
  if (ideaId.value) {
    const idea = state.ideas.find(i => i.id === ideaId.value);
    Object.assign(idea, data);
    showToast('Idea updated ✨');
  } else {
    state.ideas.push({ id: uid(), createdAt: Date.now(), ...data });
    showToast('Idea added to the board 🚀');
  }
  if (data.status === 'Posted' && !wasPosted) burstConfetti();
  saveData();
  closeIdeaModal();
  renderBoard(); renderDashboard(); renderCalendar();
});

deleteIdeaBtn.addEventListener('click', () => {
  if (!ideaId.value) return;
  state.ideas = state.ideas.filter(i => i.id !== ideaId.value);
  saveData();
  closeIdeaModal();
  showToast('Idea deleted');
  renderBoard(); renderDashboard(); renderCalendar();
});

// ---------- Board / Kanban ----------
const STATUSES = ['Idea', 'Scripting', 'Filming', 'Editing', 'Posted'];

function filteredIdeas() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const cat = document.getElementById('filterCategory').value;
  const face = document.getElementById('filterFace').value;
  return state.ideas.filter(i => {
    if (q && !i.title.toLowerCase().includes(q) && !(i.notes || '').toLowerCase().includes(q)) return false;
    if (cat && i.category !== cat) return false;
    if (face && i.face !== face) return false;
    return true;
  });
}

function categoryShort(c) {
  return { 'AI Tips': 'AI Tips', 'Design Prompts': 'Design', 'Crazy Reel': 'Crazy Reel', 'Other': 'Other' }[c] || c;
}

function renderBoard() {
  const ideas = filteredIdeas();
  STATUSES.forEach(status => {
    const col = document.getElementById('col-' + status);
    col.innerHTML = '';
    const items = ideas.filter(i => i.status === status).sort((a,b) => (a.date||'9999').localeCompare(b.date||'9999'));
    document.querySelector(`[data-count="${status}"]`).textContent = items.length;
    items.forEach(idea => col.appendChild(buildIdeaCard(idea)));
  });
}

function buildIdeaCard(idea) {
  const card = document.createElement('div');
  card.className = 'idea-card';
  card.draggable = true;
  card.dataset.id = idea.id;
  card.innerHTML = `
    <div class="ic-title"></div>
    <div class="ic-meta">
      <span class="tag"></span>
      <span class="tag"></span>
      ${idea.date ? `<span class="tag">${idea.date}</span>` : ''}
    </div>
  `;
  card.querySelector('.ic-title').textContent = idea.title;
  const tags = card.querySelectorAll('.tag');
  tags[0].textContent = categoryShort(idea.category);
  tags[1].textContent = idea.face;

  card.addEventListener('click', () => openIdeaModal(idea));
  card.addEventListener('dragstart', e => {
    card.classList.add('dragging');
    e.dataTransfer.setData('text/plain', idea.id);
  });
  card.addEventListener('dragend', () => card.classList.remove('dragging'));
  return card;
}

document.querySelectorAll('.col-list').forEach(col => {
  col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drag-over'); });
  col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
  col.addEventListener('drop', e => {
    e.preventDefault();
    col.classList.remove('drag-over');
    const id = e.dataTransfer.getData('text/plain');
    const idea = state.ideas.find(i => i.id === id);
    if (idea) {
      const newStatus = col.id.replace('col-', '');
      const wasPosted = idea.status === 'Posted';
      idea.status = newStatus;
      saveData();
      if (newStatus === 'Posted' && !wasPosted) { burstConfetti(); showToast('Posted! Let\'s goooo 🔥'); }
      else showToast(`Moved to ${newStatus}`);
      renderBoard(); renderDashboard();
    }
  });
});

['searchInput', 'filterCategory', 'filterFace'].forEach(id => {
  document.getElementById(id).addEventListener('input', renderBoard);
});

// ---------- Dashboard ----------
function renderDashboard() {
  const ideas = state.ideas;
  document.getElementById('statTotal').textContent = ideas.length;
  document.getElementById('statPosted').textContent = ideas.filter(i => i.status === 'Posted').length;
  document.getElementById('statQueue').textContent = ideas.filter(i => i.status !== 'Posted').length;
  document.getElementById('statHooks').textContent = state.hooks.length;

  const cats = ['AI Tips', 'Design Prompts', 'Crazy Reel', 'Other'];
  const catBox = document.getElementById('catBreakdown');
  catBox.innerHTML = '';
  const maxCat = Math.max(1, ...cats.map(c => ideas.filter(i => i.category === c).length));
  cats.forEach(c => {
    const n = ideas.filter(i => i.category === c).length;
    catBox.appendChild(barRow(categoryShort(c), n, maxCat));
  });

  const faces = ['Face', 'No Face', 'Either'];
  const faceBox = document.getElementById('faceBreakdown');
  faceBox.innerHTML = '';
  const maxFace = Math.max(1, ...faces.map(f => ideas.filter(i => i.face === f).length));
  faces.forEach(f => {
    const n = ideas.filter(i => i.face === f).length;
    faceBox.appendChild(barRow(f, n, maxFace));
  });

  const upNext = document.getElementById('upNext');
  upNext.innerHTML = '';
  const pending = ideas.filter(i => i.status !== 'Posted')
    .sort((a,b) => (a.date||'9999').localeCompare(b.date||'9999'))
    .slice(0, 6);
  if (!pending.length) {
    upNext.innerHTML = '<div class="empty-msg">Nothing queued yet — add an idea to get started.</div>';
  } else {
    pending.forEach(idea => {
      const row = document.createElement('div');
      row.className = 'up-next-item';
      row.innerHTML = `<span></span><span class="pill"></span>`;
      row.querySelector('span').textContent = idea.title + (idea.date ? ` (${idea.date})` : '');
      row.querySelector('.pill').textContent = idea.status;
      row.addEventListener('click', () => openIdeaModal(idea));
      row.style.cursor = 'pointer';
      upNext.appendChild(row);
    });
  }
}

function barRow(label, n, max) {
  const row = document.createElement('div');
  row.className = 'bar-row';
  row.innerHTML = `<span class="bar-label"></span><div class="bar-track"><div class="bar-fill"></div></div><span class="bar-num"></span>`;
  row.querySelector('.bar-label').textContent = label;
  row.querySelector('.bar-fill').style.width = (n / max * 100) + '%';
  row.querySelector('.bar-num').textContent = n;
  return row;
}

// ---------- Calendar ----------
let weekStart = startOfWeek(new Date());
function startOfWeek(d) {
  const date = new Date(d);
  const day = date.getDay();
  date.setDate(date.getDate() - day);
  date.setHours(0,0,0,0);
  return date;
}
function fmtDate(d) {
  return d.toISOString().slice(0,10);
}
function renderCalendar() {
  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';
  const end = new Date(weekStart); end.setDate(end.getDate() + 6);
  const opts = { month: 'short', day: 'numeric' };
  document.getElementById('weekLabel').textContent =
    weekStart.toLocaleDateString(undefined, opts) + ' – ' + end.toLocaleDateString(undefined, opts);

  const todayStr = fmtDate(new Date());
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart); d.setDate(d.getDate() + i);
    const dStr = fmtDate(d);
    const dayEl = document.createElement('div');
    dayEl.className = 'cal-day' + (dStr === todayStr ? ' today' : '');
    dayEl.innerHTML = `<div class="cd-label"></div><div class="cd-items"></div>`;
    dayEl.querySelector('.cd-label').textContent = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    const itemsBox = dayEl.querySelector('.cd-items');
    state.ideas.filter(idea => idea.date === dStr).forEach(idea => {
      const it = document.createElement('div');
      it.className = 'cal-item';
      it.textContent = idea.title;
      it.addEventListener('click', () => openIdeaModal(idea));
      itemsBox.appendChild(it);
    });
    grid.appendChild(dayEl);
  }
}
document.getElementById('prevWeek').addEventListener('click', () => {
  weekStart.setDate(weekStart.getDate() - 7); renderCalendar();
});
document.getElementById('nextWeek').addEventListener('click', () => {
  weekStart.setDate(weekStart.getDate() + 7); renderCalendar();
});

// ---------- Hook Bank ----------
const hookModalOverlay = document.getElementById('hookModalOverlay');
const hookId = document.getElementById('hookId');
const hookTextInput = document.getElementById('hookTextInput');
const hookTagInput = document.getElementById('hookTagInput');
const deleteHookBtn = document.getElementById('deleteHookBtn');

function openHookModal(hook) {
  if (hook) {
    document.getElementById('hookModalTitle').textContent = 'Edit Hook';
    hookId.value = hook.id;
    hookTextInput.value = hook.text;
    hookTagInput.value = hook.tag || '';
    deleteHookBtn.style.display = 'inline-block';
  } else {
    document.getElementById('hookModalTitle').textContent = 'New Hook';
    hookId.value = '';
    hookTextInput.value = '';
    hookTagInput.value = '';
    deleteHookBtn.style.display = 'none';
  }
  hookModalOverlay.classList.add('active');
  hookTextInput.focus();
}
function closeHookModal() { hookModalOverlay.classList.remove('active'); }

document.getElementById('openAddHook').addEventListener('click', () => openHookModal(null));
document.getElementById('cancelHookBtn').addEventListener('click', closeHookModal);
hookModalOverlay.addEventListener('click', e => { if (e.target === hookModalOverlay) closeHookModal(); });

document.getElementById('saveHookBtn').addEventListener('click', () => {
  const text = hookTextInput.value.trim();
  if (!text) { hookTextInput.focus(); return; }
  const tag = hookTagInput.value.trim();
  if (hookId.value) {
    const hook = state.hooks.find(h => h.id === hookId.value);
    hook.text = text; hook.tag = tag;
    showToast('Hook updated ✨');
  } else {
    state.hooks.push({ id: uid(), text, tag, createdAt: Date.now() });
    showToast('Hook saved ⚡');
  }
  saveData();
  closeHookModal();
  renderHooks(); renderDashboard();
});

deleteHookBtn.addEventListener('click', () => {
  if (!hookId.value) return;
  state.hooks = state.hooks.filter(h => h.id !== hookId.value);
  saveData();
  closeHookModal();
  showToast('Hook deleted');
  renderHooks(); renderDashboard();
});

function renderHooks() {
  const q = document.getElementById('hookSearch').value.toLowerCase();
  const list = document.getElementById('hookList');
  list.innerHTML = '';
  const hooks = state.hooks.filter(h => !q || h.text.toLowerCase().includes(q) || (h.tag||'').toLowerCase().includes(q));
  if (!hooks.length) {
    list.innerHTML = '<div class="empty-msg">No hooks saved yet — add your best scroll-stoppers.</div>';
    return;
  }
  hooks.slice().reverse().forEach(hook => {
    const card = document.createElement('div');
    card.className = 'hook-card';
    card.innerHTML = `<span class="hc-text"></span>${hook.tag ? '<span class="hc-tag"></span>' : ''}`;
    card.querySelector('.hc-text').textContent = hook.text;
    if (hook.tag) card.querySelector('.hc-tag').textContent = hook.tag;
    card.addEventListener('click', () => openHookModal(hook));
    list.appendChild(card);
  });
}
document.getElementById('hookSearch').addEventListener('input', renderHooks);

// ---------- Init ----------
renderDashboard();
renderBoard();
renderCalendar();
renderHooks();
