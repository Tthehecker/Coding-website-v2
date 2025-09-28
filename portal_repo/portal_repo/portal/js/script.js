// script.js: load projects.json, render cards, handle search/filter, open modal or external runner
const projectsGrid = document.getElementById('projectsGrid');
const searchInput = document.getElementById('search');
const langFilter = document.getElementById('langFilter');
const modal = document.getElementById('modal');
const modalFrame = document.getElementById('modalFrame');
const modalClose = document.getElementById('modalClose');

let projects = [];

async function loadProjects() {
  try {
    const res = await fetch('data/projects.json');
    projects = await res.json();
    renderProjects(projects);
  } catch (err) {
    projectsGrid.innerHTML = '<p>Failed to load projects.json</p>';
    console.error(err);
  }
}

function renderProjects(list) {
  projectsGrid.innerHTML = '';
  if (!list.length) { projectsGrid.innerHTML = '<p>No projects found</p>'; return; }
  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    const title = document.createElement('h4'); title.textContent = p.title;
    const desc = document.createElement('p'); desc.textContent = p.description;
    const meta = document.createElement('div'); meta.textContent = `${p.language} • ${p.tags ? p.tags.join(', ') : ''}`;
    const actions = document.createElement('div'); actions.className = 'actions';
    const openBtn = document.createElement('button'); openBtn.textContent = 'Open';
    openBtn.addEventListener('click', () => handleOpen(p));
    actions.appendChild(openBtn);

    // Run / External
    const runBtn = document.createElement('button'); runBtn.textContent = 'Run';
    runBtn.addEventListener('click', () => handleRun(p));
    actions.appendChild(runBtn);

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(meta);
    card.appendChild(actions);
    projectsGrid.appendChild(card);
  });
}

function handleOpen(project) {
  if (project.runType === 'html' && project.path) {
    modalFrame.src = project.path;
    modal.classList.remove('hidden');
  } else {
    // open details or source file
    if (project.path) window.open(project.path, '_blank');
    else if (project.runURL) window.open(project.runURL, '_blank');
    else alert('No preview available for this project.');
  }
}

function handleRun(project) {
  if (project.runType === 'html' && project.path) {
    handleOpen(project);
  } else if (project.runURL) {
    window.open(project.runURL, '_blank');
  } else {
    alert('No run URL defined for this project.');
  }
}

modalClose.addEventListener('click', () => {
  modal.classList.add('hidden');
  modalFrame.src = '';
});

searchInput.addEventListener('input', () => applyFilters());
langFilter.addEventListener('change', () => applyFilters());
document.querySelectorAll('.sidebar button').forEach(b => {
  b.addEventListener('click', () => {
    langFilter.value = b.dataset.lang || '';
    applyFilters();
  });
});

function applyFilters() {
  const q = searchInput.value.toLowerCase();
  const lang = langFilter.value;
  const filtered = projects.filter(p => {
    if (lang && p.language !== lang) return false;
    if (q && !(p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || (p.tags && p.tags.join(' ').toLowerCase().includes(q)))) return false;
    return true;
  });
  renderProjects(filtered);
}

loadProjects();
