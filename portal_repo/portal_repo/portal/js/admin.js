// admin.js - simple client-side admin demo
let admins = [];
let projects = [];

const loginBox = document.getElementById('loginBox');
const dashboard = document.getElementById('dashboard');
const loginMsg = document.getElementById('loginMsg');

async function loadAdminsAndProjects() {
  admins = await (await fetch('data/admins.json')).json();
  projects = await (await fetch('data/projects.json')).json();
}

async function init() {
  await loadAdminsAndProjects();
  document.getElementById('loginBtn').addEventListener('click', tryLogin);
  document.getElementById('addUpdate').addEventListener('click', addOrUpdateProject);
  document.getElementById('exportJson').addEventListener('click', exportProjectsJSON);
  renderProjectList();
}
init();

async function tryLogin() {
  const u = document.getElementById('username').value;
  const p = document.getElementById('password').value;
  let ok = false;
  for (const a of admins) {
    if (a.hashType === 'plain' && a.username === u && a.password === p) { ok = true; break; }
    if (a.hashType === 'bcrypt' && a.username === u && a.passwordHash) {
      // bcrypt compare (client-side) - note: still insecure in public site
      const match = await bcrypt.compare(p, a.passwordHash);
      if (match) { ok = true; break; }
    }
  }
  if (ok) {
    loginBox.style.display = 'none';
    dashboard.style.display = 'block';
    sessionStorage.setItem('isAdmin', 'true');
    renderProjectList();
  } else {
    loginMsg.textContent = 'Login failed';
  }
}

function renderProjectList() {
  const list = document.getElementById('projectList');
  list.innerHTML = '';
  projects.forEach(p => {
    const div = document.createElement('div');
    div.style.border = '1px solid #ccc'; div.style.padding = '8px'; div.style.marginBottom = '8px';
    div.innerHTML = `<strong>${p.title}</strong> (${p.language})<br>${p.description || ''}`;
    const del = document.createElement('button'); del.textContent = 'Delete';
    del.addEventListener('click', () => {
      if (!confirm('Delete?')) return;
      projects = projects.filter(x => x.id !== p.id);
      renderProjectList();
    });
    const edit = document.createElement('button'); edit.textContent = 'Edit';
    edit.addEventListener('click', () => {
      document.getElementById('pId').value = p.id;
      document.getElementById('pTitle').value = p.title;
      document.getElementById('pLang').value = p.language;
      document.getElementById('pRunType').value = p.runType;
      document.getElementById('pPath').value = p.runURL || p.path || '';
      document.getElementById('pDesc').value = p.description || '';
    });
    div.appendChild(edit); div.appendChild(del);
    list.appendChild(div);
  });
}

function addOrUpdateProject() {
  const id = document.getElementById('pId').value.trim();
  const title = document.getElementById('pTitle').value;
  const language = document.getElementById('pLang').value;
  const runType = document.getElementById('pRunType').value;
  const pathOrURL = document.getElementById('pPath').value;
  const description = document.getElementById('pDesc').value;

  if (!id) { alert('Provide id'); return; }
  const existing = projects.find(p => p.id === id);
  const entry = { id, title, language, runType, description };
  if (runType === 'html') entry.path = pathOrURL;
  else entry.runURL = pathOrURL;
  if (existing) {
    Object.assign(existing, entry);
  } else {
    projects.push(entry);
  }
  renderProjectList();
  alert('Updated local projects (not yet saved to repo). Use Export to download projects.json');
}

function exportProjectsJSON() {
  const blob = new Blob([JSON.stringify(projects, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'projects.json';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
