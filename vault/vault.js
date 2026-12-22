let posts = [];

async function loadPosts() {
  try {
    const res = await fetch('posts.json');
    posts = await res.json();
  } catch (e) {
    posts = [];
  }
  posts.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  renderGrid();
}

function categoryShort(c) {
  return { 'AI Tips': 'AI Tips', 'Design Prompts': 'Design', 'Crazy Reel': 'Crazy Reel', 'Other': 'Other' }[c] || c;
}

function renderGrid() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const cat = document.getElementById('filterCategory').value;
  const grid = document.getElementById('vaultGrid');
  const emptyMsg = document.getElementById('emptyMsg');
  grid.innerHTML = '';

  const filtered = posts.filter(p => {
    if (cat && p.category !== cat) return false;
    if (q) {
      const hay = [p.title, p.prompt, p.notes, ...(p.tools || [])].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  emptyMsg.style.display = filtered.length ? 'none' : 'block';

  filtered.forEach((post, i) => {
    const card = document.createElement('div');
    card.className = 'post-card';
    card.style.animationDelay = (i * 0.05) + 's';
    card.innerHTML = `
      <span class="post-category"></span>
      <h3></h3>
      <div class="post-date"></div>
      <div class="post-preview"></div>
      <div class="post-tools"></div>
    `;
    card.querySelector('.post-category').textContent = categoryShort(post.category);
    card.querySelector('h3').textContent = post.title;
    card.querySelector('.post-date').textContent = formatDate(post.date);
    card.querySelector('.post-preview').textContent = post.notes || '';
    const toolsBox = card.querySelector('.post-tools');
    (post.tools || []).forEach(t => {
      const chip = document.createElement('span');
      chip.className = 'tool-chip';
      chip.textContent = t;
      toolsBox.appendChild(chip);
    });
    card.addEventListener('click', () => openDetail(post));
    grid.appendChild(card);
  });
}

function formatDate(d) {
  if (!d) return '';
  const date = new Date(d + 'T00:00:00');
  if (isNaN(date)) return d;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function openDetail(post) {
  document.getElementById('detailCategory').textContent = categoryShort(post.category);
  document.getElementById('detailTitle').textContent = post.title;
  document.getElementById('detailDate').textContent = formatDate(post.date);
  document.getElementById('detailPrompt').textContent = post.prompt || '(no prompt for this one)';
  document.getElementById('detailNotes').textContent = post.notes || '';

  const toolsBox = document.getElementById('detailTools');
  toolsBox.innerHTML = '';
  (post.tools || []).forEach(t => {
    const chip = document.createElement('span');
    chip.className = 'tool-chip';
    chip.textContent = t;
    toolsBox.appendChild(chip);
  });

  const reelLink = document.getElementById('detailReelLink');
  if (post.reelUrl) {
    reelLink.href = post.reelUrl;
    reelLink.style.display = 'inline-flex';
  } else {
    reelLink.style.display = 'none';
  }

  document.getElementById('copyPromptBtn').onclick = () => {
    navigator.clipboard.writeText(post.prompt || '').then(() => showToast('Prompt copied ✨'));
  };

  document.getElementById('detailOverlay').classList.add('active');
}

document.getElementById('closeDetailBtn').addEventListener('click', () => {
  document.getElementById('detailOverlay').classList.remove('active');
});
document.getElementById('detailOverlay').addEventListener('click', e => {
  if (e.target === document.getElementById('detailOverlay')) {
    document.getElementById('detailOverlay').classList.remove('active');
  }
});

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

document.getElementById('searchInput').addEventListener('input', renderGrid);
document.getElementById('filterCategory').addEventListener('change', renderGrid);

loadPosts();
