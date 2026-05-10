let tasks = JSON.parse(localStorage.getItem('tf_tasks') || 'null') || [
  {id:1,title:'Review project requirements document',cat:'work',prio:'high',done:false,date:getDate()},
  {id:2,title:'Buy groceries for the week',cat:'personal',prio:'low',done:false,date:getDate()},
  {id:3,title:'Submit assignment before deadline',cat:'urgent',prio:'high',done:false,date:getDate()},
  {id:4,title:'Fix API integration bug in backend',cat:'work',prio:'med',done:true,date:getDate()},
  {id:5,title:'Plan weekend trip itinerary',cat:'personal',prio:'low',done:false,date:getDate()},
];
let filter = 'all';
let nextId = tasks.length ? Math.max(...tasks.map(t=>t.id))+1 : 1;

function getDate() {
  return new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
}

function save() { localStorage.setItem('tf_tasks', JSON.stringify(tasks)); }

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

function addTask() {
  const inp = document.getElementById('task-input');
  const v = inp.value.trim();
  if (!v) {
    inp.focus();
    inp.style.borderColor = 'var(--red)';
    setTimeout(() => inp.style.borderColor = '', 700);
    return;
  }
  tasks.unshift({
    id: nextId++,
    title: v,
    cat: document.getElementById('cat-select').value,
    prio: document.getElementById('prio-select').value,
    done: false,
    date: getDate()
  });
  inp.value = '';
  save(); render();
  showToast('Task added');
}

function toggle(id) {
  tasks = tasks.map(t => t.id===id ? {...t, done:!t.done} : t);
  save(); render();
  const t = tasks.find(t=>t.id===id);
  showToast(t.done ? 'Task completed' : 'Task reopened');
}

function del(id) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id!==id);
  save(); render();
  showToast('Task deleted');
}

function setFilter(f, el) {
  filter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  render();
}

function filtered() {
  if (filter==='all')    return tasks;
  if (filter==='active') return tasks.filter(t=>!t.done);
  if (filter==='done')   return tasks.filter(t=>t.done);
  return tasks.filter(t=>t.cat===filter);
}

function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function render() {
  document.getElementById('date-badge').textContent =
    new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});

  const total  = tasks.length;
  const done   = tasks.filter(t=>t.done).length;
  const active = total - done;
  const urgent = tasks.filter(t=>t.cat==='urgent'&&!t.done).length;
  const pct    = total ? Math.round(done/total*100) : 0;

  document.getElementById('stats').innerHTML = `
    <div class="stat-card s-blue">
      <div class="stat-val">${total}</div>
      <div class="stat-lbl">Total</div>
    </div>
    <div class="stat-card s-green">
      <div class="stat-val">${active}</div>
      <div class="stat-lbl">Active</div>
    </div>
    <div class="stat-card s-amber">
      <div class="stat-val">${done}</div>
      <div class="stat-lbl">Done</div>
    </div>
    <div class="stat-card s-purple">
      <div class="stat-val">${urgent}</div>
      <div class="stat-lbl">Urgent</div>
    </div>
  `;

  document.getElementById('progress').style.width = pct + '%';
  document.getElementById('pct-label').textContent = pct + '%';

  const list = filtered();
  const labels = {all:'All tasks',active:'Active tasks',done:'Completed',urgent:'Urgent',work:'Work',personal:'Personal'};
  document.getElementById('section-label').textContent =
    `${labels[filter] || ''} · ${list.length} item${list.length!==1?'s':''}`;

  const el = document.getElementById('task-list');
  if (!list.length) {
    el.innerHTML = `
      <div class="empty">
        <div class="empty-icon">◎</div>
        <h3>Nothing here</h3>
        <p>Add a task above to get started</p>
      </div>`;
    return;
  }

  el.innerHTML = list.map((t,i) => `
    <div class="task-card ${t.done?'done':''}" style="animation-delay:${i*0.04}s">
      <div class="check-btn ${t.done?'checked':''}" onclick="toggle(${t.id})"
           role="checkbox" aria-checked="${t.done}" tabindex="0"
           onkeydown="if(event.key==='Enter'||event.key===' ')toggle(${t.id})">
        <svg viewBox="0 0 12 12"><polyline points="2,6 5,9 10,3"/></svg>
      </div>
      <div class="task-body">
        <div class="task-title">${esc(t.title)}</div>
        <div class="task-meta">
          <span class="badge badge-${t.cat}">${t.cat}</span>
          <span class="prio prio-${t.prio}">
            <span class="prio-dot"></span>${t.prio}
          </span>
          <span class="task-date">${t.date}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="icon-btn del" onclick="del(${t.id})" aria-label="Delete task">
          <svg viewBox="0 0 14 14"><polyline points="2,4 12,4"/><path d="M5,4V3h4v1"/><path d="M3,4l1,8h6l1-8"/></svg>
        </button>
      </div>
    </div>
  `).join('');
}

document.getElementById('task-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

render();
