// Operator's Playbook — render & interactivity
(function () {
  const data = window.PLAYBOOK;
  const STORAGE_KEY = 'op-playbook-state-v1';
  const state = loadState();

  function loadState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  function setVal(key, val) { state[key] = val; saveState(); updateProgress(); }
  function getVal(key, def = '') { return state[key] !== undefined ? state[key] : def; }

  // ───── helpers ─────
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  function makeField(key, opts = {}) {
    const { tag = 'textarea', placeholder = '', cls = '', value } = opts;
    const v = value !== undefined ? value : getVal(key, '');
    if (tag === 'textarea') {
      return `<textarea class="field ${cls}" data-key="${key}" placeholder="${esc(placeholder)}">${esc(v)}</textarea>`;
    }
    return `<input class="${cls}" data-key="${key}" type="text" value="${esc(v)}" placeholder="${esc(placeholder)}" />`;
  }

  // ───── render: hero ─────
  function renderHero() {
    return `
    <section class="hero" id="top">
      <div class="top">
        <span class="l"><span class="dot"></span>&nbsp;&nbsp;${esc(data.meta.program)} · ${esc(data.meta.edition)}</span>
        <span>${esc(data.meta.publisher)}</span>
      </div>
      <h1>
        <span class="small">The</span>
        Operator's<br/><span class="accent">Playbook.</span>
      </h1>
      <p class="lede">A companion workbook for the AI for Operators cohort. ${esc(data.meta.tagline)}</p>

      <div class="meta-grid">
        <div><span class="k">Operator</span>${makeField('hero.operator', { tag:'input', placeholder:'Your name' })}</div>
        <div><span class="k">Role / Company</span>${makeField('hero.role', { tag:'input', placeholder:'Title, org' })}</div>
        <div><span class="k">Cohort</span><span class="v">Cohort 01 · Edition 1.32</span></div>
        <div><span class="k">Start date</span>${makeField('hero.start', { tag:'input', placeholder:'YYYY / MM / DD' })}</div>
      </div>
    </section>`;
  }

  // ───── render: how to use ─────
  function renderHowToUse() {
    const rules = data.meta.rules.map(r => `
      <div class="rule">
        <span class="n">${esc(r.n)}</span>
        <span class="b">${esc(r.b)}</span>
        <span class="t">${esc(r.t)}</span>
      </div>`).join('');
    return `
    <section class="block" id="how">
      <div class="section-head">
        <span class="id"><span class="accent">00 ·</span> How to use this playbook</span>
        <h2>Read once.<br/>Fill in for the rest of your career.</h2>
      </div>
      <p style="font-size:18px; line-height:1.55; max-width:720px; margin:0 0 32px; color:rgba(17,17,17,0.78);">
        Every session has space for the prompts you keep, the notes you take, and the deliverables you ship.
        What you walk out with at the end of week five is built page by page, here.
      </p>
      <div class="rules-grid">${rules}</div>
    </section>`;
  }

  // ───── render: program at a glance ─────
  function renderProgram() {
    const rows = data.weeks.map(w => `
      <a class="program-row" href="#w${w.n}">
        <span class="wk">${esc(w.n)}</span>
        <div class="body">
          <div class="ph">${esc(w.phase)}</div>
          <div class="cap">${esc(w.title)}</div>
        </div>
        <div class="promise">${esc(w.promise)}</div>
        <div class="arrow">→</div>
      </a>`).join('');
    return `
    <section class="block" id="program">
      <div class="section-head">
        <span class="id"><span class="accent">00 ·</span> Program at a glance</span>
        <h2>Five weeks.<br/>One operating system.</h2>
      </div>
      <p style="font-size:18px; line-height:1.55; max-width:720px; margin:0 0 32px; color:rgba(17,17,17,0.78);">
        The program builds in layers. Each week installs one capability that compounds with the last.
      </p>
      <div class="program-table">${rows}</div>
    </section>`;
  }

  // ───── render: session ─────
  function renderSession(s, weekN) {
    const tools = s.tools.map(t => `<span>${esc(t)}</span>`).join('');
    const prompts = s.prompts.map(p => `
      <div class="prompt">
        <div class="ph">
          <span class="pid">Prompt ${esc(p.id)}</span>
          <span class="pt">${esc(p.title)}</span>
          <button class="copy" data-copy="${esc(p.id)}">Copy</button>
        </div>
        <div class="body" data-prompt-body="${esc(p.id)}" contenteditable="true" data-key="prompt.${s.id}.${p.id}.body">${esc(getVal(`prompt.${s.id}.${p.id}.body`, p.body || ''))}</div>
        <div class="meta">
          <label>Use / model ${makeField(`prompt.${s.id}.${p.id}.model`, { tag:'input', placeholder:'Claude 3.5 Sonnet…' })}</label>
          <label>Result ${makeField(`prompt.${s.id}.${p.id}.result`, { tag:'input', placeholder:'Worked / mid / kill' })}</label>
        </div>
      </div>`).join('');

    const checks = s.deliverables.map((d, i) => {
      const key = `check.${s.id}.${i}`;
      const done = getVal(key, false);
      return `<div class="check ${done?'done':''}" data-check="${key}">
        <div class="box"></div>
        <div class="lab">${esc(d)}</div>
        <div class="stamp">${done ? 'Shipped' : 'Pending'}</div>
      </div>`;
    }).join('');

    return `
    <section class="session" id="s${s.id}">
      <div class="ses-head">
        <h4 class="num">${esc(s.id)}</h4>
        <div>
          <div class="meta">
            <span>Week ${esc(weekN)} · ${esc(s.id.split('.')[0])} of 5</span>
            <span class="session-no">Session ${esc(s.id.split('.')[1])} of 4</span>
          </div>
          <h3>${esc(s.title)}</h3>
        </div>
      </div>

      <div class="ses-grid">

        <div class="ses-row">
          <div class="k">Intent</div>
          <div class="v"><div class="intent">${esc(s.intent)}</div></div>
        </div>

        <div class="ses-row">
          <div class="k">Tools</div>
          <div class="v"><div class="tools">${tools}</div></div>
        </div>

        <div class="ses-row">
          <div class="k">Notes</div>
          <div class="v">${makeField(`notes.${s.id}`, { placeholder:'Live during the session. Capture the texture, not just the bullets.', cls:'medium' })}</div>
        </div>

        <div class="ses-row">
          <div class="k">Prompts</div>
          <div class="v"><div class="prompt-stack">${prompts}</div></div>
        </div>

        <div class="ses-row">
          <div class="k">Deliverables</div>
          <div class="v"><div class="checklist">${checks}</div></div>
        </div>

        <div class="ses-row">
          <div class="k">Practice</div>
          <div class="v">
            <div style="font-size:17px; line-height:1.5; margin-bottom:14px; max-width:720px;">${esc(s.practice)}</div>
            ${makeField(`practice.${s.id}`, { placeholder:'What I will do this week:', cls:'short' })}
          </div>
        </div>

        <div class="ses-row last">
          <div class="k">Reflection</div>
          <div class="v">
            <div style="font-style:italic; font-size:18px; line-height:1.5; margin-bottom:14px; color:rgba(17,17,17,0.78); max-width:720px;">${esc(s.reflection)}</div>
            ${makeField(`reflect.${s.id}`, { placeholder:'Answer it.', cls:'medium' })}
          </div>
        </div>

      </div>
    </section>`;
  }

  // ───── render: week ─────
  function renderWeek(w) {
    const sesList = w.sessions.map(s => `
      <a href="#s${s.id}">
        <span class="id">${esc(s.id)}</span>
        <span class="t">${esc(s.title)}</span>
        <span class="d">${esc(s.intent.split('.')[0])}.</span>
      </a>`).join('');
    const sessions = w.sessions.map(s => renderSession(s, w.n)).join('');

    // capstone
    const inv = Array.from({length: 6}, (_, i) => {
      const n = String(i+1).padStart(2,'0');
      return `<div class="inv-row">
        <span class="n">${n}</span>
        <input data-key="inv.${w.n}.${i}.artifact" type="text" placeholder="Artifact" value="${esc(getVal(`inv.${w.n}.${i}.artifact`,''))}" />
        <input data-key="inv.${w.n}.${i}.where" type="text" placeholder="Where it lives" value="${esc(getVal(`inv.${w.n}.${i}.where`,''))}" />
      </div>`;
    }).join('');

    return `
    <section class="week" id="w${w.n}">
      <div class="head">
        <h2 class="num">${esc(w.n)}</h2>
        <div class="right">
          <div class="ph">Week ${esc(w.n)} · ${esc(w.phase)}</div>
          <h3 class="ttl">${esc(w.title)}</h3>
          <div class="promise">${esc(w.promise)}</div>
        </div>
      </div>
      <div class="ses-list">${sesList}</div>
    </section>
    ${sessions}
    <section class="capstone" id="cap${w.n}">
      <div class="ttl">Week ${esc(w.n)} · Capstone</div>
      <h2>What you walk out <span class="accent">with.</span></h2>
      <p class="promise">${esc(w.capstone)}</p>

      <div class="inv-head">
        <span>#</span>
        <span>Artifact</span>
        <span>Where it lives</span>
      </div>
      ${inv}

      <div class="end-q">
        <span class="q">What system did I install this week<br/>that I will still be using in six months?</span>
        <textarea class="field medium" data-key="cap.${w.n}.q1" placeholder="Be specific.">${esc(getVal(`cap.${w.n}.q1`,''))}</textarea>
      </div>
      <div class="end-q">
        <span class="q">What did I underestimate?</span>
        <textarea class="field medium" data-key="cap.${w.n}.q2" placeholder="Be honest.">${esc(getVal(`cap.${w.n}.q2`,''))}</textarea>
      </div>
    </section>`;
  }

  // ───── appendix renderers ─────
  function renderAppendixA(a) {
    const slots = a.slots.map((label, i) => {
      const id = String(i+1).padStart(2,'0');
      return `<div class="prompt">
        <div class="ph">
          <span class="pid">${id}</span>
          <span class="pt">${esc(label)}</span>
          <button class="copy" data-copy-target="lib.${i}">Copy</button>
        </div>
        <div class="body" contenteditable="true" data-key="lib.${i}.body" data-prompt-body="lib.${i}">${esc(getVal(`lib.${i}.body`,''))}</div>
        <div class="meta">
          <label>Use / model ${makeField(`lib.${i}.model`, { tag:'input', placeholder:'—' })}</label>
        </div>
      </div>`;
    }).join('');
    return `<div class="lib-grid">${slots}</div>`;
  }

  function renderAppendixB(a) {
    const head = `<div class="stack-row head"><div class="k">Layer</div><div class="tool">Tool</div><div class="use">Use case</div></div>`;
    const rows = a.layers.map((layer, i) => `
      <div class="stack-row">
        <div class="k">${esc(layer)}</div>
        <div><input data-key="stack.${i}.tool" type="text" placeholder="—" value="${esc(getVal(`stack.${i}.tool`,''))}" /></div>
        <div><input data-key="stack.${i}.use" type="text" placeholder="—" value="${esc(getVal(`stack.${i}.use`,''))}" /></div>
      </div>`).join('');
    return `<div class="stack-table">${head}${rows}</div>`;
  }

  function renderAppendixC(a) {
    const rows = a.gaps.map((g, i) => {
      const score = getVal(`diag.${i}.score`, 0);
      const buttons = [1,2,3,4,5].map(n => `<button data-score="diag.${i}.score" data-n="${n}" class="${score===n?'on':''}">${n}</button>`).join('');
      return `<div class="gap-row">
        <div class="left">
          <h4 class="k">${esc(g.k)}</h4>
          <p class="q">${esc(g.q)}</p>
          <textarea class="field" data-key="diag.${i}.evidence" placeholder="Evidence">${esc(getVal(`diag.${i}.evidence`,''))}</textarea>
        </div>
        <div class="right">
          <span class="lab">Score · / 5</span>
          <div class="score">${buttons}</div>
        </div>
      </div>`;
    }).join('');
    return `${rows}
      <div style="margin-top:48px; padding-top:32px; border-top:2px solid var(--ink); display:grid; grid-template-columns: 240px 1fr; gap:32px;">
        <div>
          <div class="lab" style="font-family:var(--mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:var(--mute-paper); margin-bottom:8px;">The single biggest leverage point</div>
          <div style="font-size:16px; line-height:1.5; color:rgba(17,17,17,0.7); font-style:italic; max-width:240px;">Rarely the lowest-scoring gap. The one where a small change creates the most downstream effect.</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:14px;">
          <label class="lab" style="font-family:var(--mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:var(--mute-paper);">My pick</label>
          ${makeField('diag.pick', { tag:'input', placeholder:'Visibility / Accountability / Capacity / Documentation' })}
          <label class="lab" style="font-family:var(--mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:var(--mute-paper);">Why</label>
          ${makeField('diag.why', { placeholder:'Make the case.', cls:'medium' })}
        </div>
      </div>`;
  }

  function renderAppendixD() {
    return `
      <div class="port-grid">
        <div><span class="k">Operation</span><input data-key="port.op" type="text" placeholder="—" value="${esc(getVal('port.op',''))}" /></div>
        <div><span class="k">Role</span><input data-key="port.role" type="text" placeholder="—" value="${esc(getVal('port.role',''))}" /></div>
        <div><span class="k">Duration</span><input data-key="port.dur" type="text" placeholder="—" value="${esc(getVal('port.dur',''))}" /></div>
      </div>

      <div style="display:grid; grid-template-columns: 200px 1fr; gap: 32px; padding: 24px 0; border-top:1px solid var(--rule-thin);">
        <div class="lab" style="font-family:var(--mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:var(--mute-paper); padding-top:14px;">Situation inherited</div>
        ${makeField('port.sit', { placeholder:'What you walked into.', cls:'medium' })}
      </div>
      <div style="display:grid; grid-template-columns: 200px 1fr; gap: 32px; padding: 24px 0; border-top:1px solid var(--rule-thin);">
        <div class="lab" style="font-family:var(--mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:var(--mute-paper); padding-top:14px;">Systems built</div>
        ${makeField('port.systems', { placeholder:'What you installed.', cls:'medium' })}
      </div>

      <div style="margin: 32px 0 24px;">
        <div class="lab" style="font-family:var(--mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:var(--mute-paper); margin-bottom:14px;">Measurable results</div>
        <div class="ba-grid">
          <div class="col">
            <div class="h"><span class="tag before">Before</span><span>—</span></div>
            <textarea class="field" data-key="port.before">${esc(getVal('port.before',''))}</textarea>
          </div>
          <div class="col">
            <div class="h"><span class="tag after">After</span><span>—</span></div>
            <textarea class="field" data-key="port.after">${esc(getVal('port.after',''))}</textarea>
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns: 200px 1fr; gap: 32px; padding: 24px 0; border-top:1px solid var(--rule-thin);">
        <div class="lab" style="font-family:var(--mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:var(--mute-paper); padding-top:14px;">Two-line summary</div>
        ${makeField('port.summary', { placeholder:'If someone asks what you did in one breath, this is the answer.', cls:'short' })}
      </div>`;
  }

  function renderAppendix(a) {
    let body = '';
    if (a.id === 'A') body = renderAppendixA(a);
    else if (a.id === 'B') body = renderAppendixB(a);
    else if (a.id === 'C') body = renderAppendixC(a);
    else if (a.id === 'D') body = renderAppendixD(a);
    return `
      <section class="appendix" id="ap${a.id}">
        <div class="ah">
          <div class="id">
            <span>Appendix</span>
            <span class="ax">${esc(a.id)}</span>
          </div>
          <div class="right">
            <h2>${esc(a.title)}</h2>
            <p class="lede">${esc(a.lede)}</p>
          </div>
        </div>
        ${body}
      </section>`;
  }

  // ───── sidebar ─────
  function renderSidebar() {
    const groups = data.weeks.map(w => `
      <div class="group">
        <div class="gh"><span>Week ${esc(w.n)}</span><span class="gn">${esc(w.phase)}</span></div>
        <a href="#w${w.n}"><span class="id">${esc(w.n)}.0</span><span class="t">${esc(w.title)}</span></a>
        ${w.sessions.map(s => `<a href="#s${s.id}"><span class="id">${esc(s.id)}</span><span class="t">${esc(s.title)}</span></a>`).join('')}
        <a href="#cap${w.n}"><span class="id">${esc(w.n)}.C</span><span class="t" style="color:var(--accent);">Capstone</span></a>
      </div>`).join('');
    const apps = data.appendices.map(a => `<a href="#ap${a.id}"><span class="id">${esc(a.id)}</span><span class="t">${esc(a.title)}</span></a>`).join('');
    return `
      <nav class="side">
        <div class="brand">
          <span class="lo">Operator's <span class="accent">Playbook.</span></span>
          <span class="meta">Edition 1.32 · Cohort 01</span>
        </div>
        <div class="group">
          <div class="gh"><span>Front</span></div>
          <a href="#top"><span class="id">00</span><span class="t">Cover</span></a>
          <a href="#how"><span class="id">00.1</span><span class="t">How to use</span></a>
          <a href="#program"><span class="id">00.2</span><span class="t">Program at a glance</span></a>
        </div>
        ${groups}
        <div class="group">
          <div class="gh"><span>Appendix</span></div>
          ${apps}
        </div>
        <div class="progress">
          <div class="gh"><span>Progress</span><span class="pct">0%</span></div>
          <div class="bar"><i style="width:0%"></i></div>
        </div>
      </nav>`;
  }

  // ───── colophon ─────
  function renderColophon() {
    return `
    <footer class="colophon">
      <p class="closing">You did the work. <span class="accent">Now go run something.</span></p>
      <div class="row">
        <span>Operator's Playbook · ${esc(data.meta.edition)}</span>
        <span>${esc(data.meta.publisher)}</span>
        <span>End of book</span>
      </div>
      <div class="row">
        <span>Set in Inter Tight &amp; JetBrains Mono.</span>
        <span>Printed on warm white.</span>
        <span>2026 / 04</span>
      </div>
    </footer>`;
  }

  // ───── progress ─────
  function updateProgress() {
    let total = 0, done = 0;
    data.weeks.forEach(w => w.sessions.forEach(s => {
      s.deliverables.forEach((_, i) => {
        total++;
        if (state[`check.${s.id}.${i}`]) done++;
      });
    }));
    const pct = total ? Math.round(done / total * 100) : 0;
    const bar = document.querySelector('nav.side .bar i');
    const pctEl = document.querySelector('nav.side .pct');
    if (bar) bar.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
  }

  // ───── toast ─────
  let toastTimer;
  function toast(msg) {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
  }

  // ───── mount ─────
  function mount() {
    const sidebar = renderSidebar();
    const main = `<main>
      ${renderHero()}
      ${renderHowToUse()}
      ${renderProgram()}
      ${data.weeks.map(renderWeek).join('')}
      ${data.appendices.map(renderAppendix).join('')}
      ${renderColophon()}
    </main>`;
    document.body.innerHTML = `<button class="nav-toggle" id="navToggle" aria-label="Toggle navigation"><span class="bars"><i></i></span></button>
      <div class="nav-scrim" id="navScrim"></div>
      <div class="shell">${sidebar}${main}</div>
      <div class="action-bar" id="actionBar">
        <button class="act" id="savePdfBtn" title="Save your filled-in playbook as a PDF">
          <span class="ic">↓</span><span class="lab">Save PDF</span>
        </button>
        <button class="act" id="backupBtn" title="Download a backup file of all your answers">
          <span class="ic">⇪</span><span class="lab">Backup</span>
        </button>
        <button class="act" id="restoreBtn" title="Restore answers from a backup file">
          <span class="ic">⇫</span><span class="lab">Restore</span>
        </button>
        <button class="act warn" id="resetBtn" title="Clear all answers">
          <span class="ic">×</span><span class="lab">Reset</span>
        </button>
        <input type="file" id="restoreFile" accept="application/json,.json" style="display:none" />
      </div>`;
    bind();
    updateProgress();
  }

  // ───── bind ─────
  function bind() {
    // text inputs / textareas / contenteditable saving
    document.body.addEventListener('input', (e) => {
      const t = e.target;
      const key = t.dataset.key;
      if (!key) return;
      if (t.isContentEditable) {
        setVal(key, t.innerText);
      } else {
        setVal(key, t.value);
      }
    });

    // checklist clicks
    document.body.addEventListener('click', (e) => {
      // mobile nav toggle: open/close drawer
      if (e.target.closest('#navToggle')) {
        document.body.classList.toggle('nav-open');
        return;
      }
      // tap scrim or any sidebar link to close drawer
      if (e.target.closest('#navScrim')) {
        document.body.classList.remove('nav-open');
        return;
      }
      if (e.target.closest('nav.side a') && document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        // let the anchor jump happen normally
      }

      const c = e.target.closest('.check');
      if (c) {
        const key = c.dataset.check;
        const next = !state[key];
        if (next) state[key] = true; else delete state[key];
        saveState();
        c.classList.toggle('done', next);
        c.querySelector('.stamp').textContent = next ? 'Shipped' : 'Pending';
        updateProgress();
        return;
      }

      // diagnostic score
      const sb = e.target.closest('[data-score]');
      if (sb) {
        const key = sb.dataset.score;
        const n = parseInt(sb.dataset.n, 10);
        const cur = state[key];
        const next = cur === n ? 0 : n;
        state[key] = next;
        saveState();
        sb.parentElement.querySelectorAll('button').forEach(b => {
          b.classList.toggle('on', parseInt(b.dataset.n,10) === next);
        });
        return;
      }

      // copy buttons
      const cb = e.target.closest('.copy');
      if (cb) {
        const promptEl = cb.closest('.prompt').querySelector('.body');
        const text = promptEl ? promptEl.innerText : '';
        if (!text.trim()) { toast('Nothing to copy yet'); return; }
        navigator.clipboard.writeText(text).then(() => toast('Prompt copied'));
        return;
      }

      // reset
      if (e.target.closest('#resetBtn')) {
        if (confirm('Clear every answer in this workbook? This cannot be undone.')) {
          localStorage.removeItem(STORAGE_KEY);
          location.reload();
        }
        return;
      }

      // save as pdf — opens the browser's print dialog with our @media print stylesheet applied.
      // works on desktop (Cmd/Ctrl+P → Save as PDF) and iOS Safari (Share → Print → pinch to PDF).
      if (e.target.closest('#savePdfBtn')) {
        // before printing, sync any contenteditable values one more time so latest text renders
        document.querySelectorAll('[contenteditable="true"][data-key]').forEach(el => {
          state[el.dataset.key] = el.innerText;
        });
        saveState();
        // give layout a beat to settle, then print
        setTimeout(() => window.print(), 50);
        return;
      }

      // backup — download the entire state as a JSON file the student can email to themselves
      if (e.target.closest('#backupBtn')) {
        const operator = (state['hero.operator'] || 'operator').toString().trim().replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'operator';
        const stamp = new Date().toISOString().slice(0,10);
        const payload = {
          schema: 'op-playbook-state-v1',
          edition: data.meta.edition,
          exportedAt: new Date().toISOString(),
          state: state
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `operators-playbook-${operator}-${stamp}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast('Backup downloaded');
        return;
      }

      // restore — open the file picker; restore handler is attached separately to the input
      if (e.target.closest('#restoreBtn')) {
        document.getElementById('restoreFile').click();
        return;
      }
    });

    // restore handler — read the JSON file, validate, replace state, reload
    const restoreInput = document.getElementById('restoreFile');
    if (restoreInput) {
      restoreInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const parsed = JSON.parse(ev.target.result);
            const incoming = parsed && parsed.state && typeof parsed.state === 'object' ? parsed.state : null;
            if (!incoming) throw new Error('Not a valid playbook backup');
            if (!confirm('Restore from backup? This will replace every answer currently in the workbook.')) {
              restoreInput.value = '';
              return;
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
            toast('Backup restored');
            setTimeout(() => location.reload(), 600);
          } catch (err) {
            alert('Could not read that file. It needs to be a backup .json exported from this playbook.');
            restoreInput.value = '';
          }
        };
        reader.readAsText(file);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
