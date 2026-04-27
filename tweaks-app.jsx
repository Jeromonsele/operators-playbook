// Tweaks app for Operator's Playbook
// Updates DOM + CSS variables live so the page can be re-skinned without a full re-render.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "publisher": "Spring 2026",
  "edition": "Edition 1.32 · Cohort 01",
  "program": "AI for Operators",
  "tagline": "Five weeks. Twenty sessions. One portable operating system.",
  "accent": "#E63B11",
  "paper": "#F2F0EB",
  "ink": "#111111",
  "headlineSize": 168,
  "showProgressBar": true,
  "showResetBtn": true
}/*EDITMODE-END*/;

function applyTweaks(t) {
  // CSS variables
  const root = document.documentElement;
  root.style.setProperty('--accent', t.accent);
  root.style.setProperty('--paper', t.paper);
  root.style.setProperty('--ink', t.ink);
  root.style.setProperty('--warm', t.paper);

  // hero headline size
  const h1 = document.querySelector('section.hero h1');
  if (h1) h1.style.fontSize = `clamp(72px, 11vw, ${t.headlineSize}px)`;

  // Top strip publisher (right span) + sidebar brand meta + colophon
  const heroTop = document.querySelectorAll('section.hero .top span');
  if (heroTop.length >= 2) {
    heroTop[0].innerHTML = `<span class="dot"></span>&nbsp;&nbsp;${t.program} · ${t.edition}`;
    heroTop[1].textContent = t.publisher;
  }

  const lede = document.querySelector('section.hero .lede');
  if (lede) lede.innerHTML = `A companion workbook for the ${t.program} cohort. ${t.tagline}`;

  const cohortCell = document.querySelectorAll('section.hero .meta-grid .v');
  if (cohortCell[0]) cohortCell[0].textContent = t.edition;

  const sideMeta = document.querySelector('nav.side .brand .meta');
  if (sideMeta) sideMeta.textContent = t.edition;

  const colRows = document.querySelectorAll('footer.colophon .row');
  if (colRows[0]) {
    const spans = colRows[0].querySelectorAll('span');
    if (spans[0]) spans[0].textContent = `Operator's Playbook · ${t.edition}`;
    if (spans[1]) spans[1].textContent = t.publisher;
  }

  // toggles
  const prog = document.querySelector('nav.side .progress');
  if (prog) prog.style.display = t.showProgressBar ? '' : 'none';
  const reset = document.getElementById('resetBtn');
  if (reset) reset.style.display = t.showResetBtn ? '' : 'none';
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => { applyTweaks(t); }, [t]);

  // Run once after the page renderer mounts (it replaces document.body, so we run it on a tick).
  React.useEffect(() => {
    const id = setInterval(() => {
      if (document.querySelector('section.hero')) {
        applyTweaks(t);
        clearInterval(id);
      }
    }, 60);
    return () => clearInterval(id);
  }, []);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Imprint" />
      <TweakText label="Publisher line" value={t.publisher}
        onChange={(v) => setTweak('publisher', v)} />
      <TweakText label="Edition" value={t.edition}
        onChange={(v) => setTweak('edition', v)} />
      <TweakText label="Program" value={t.program}
        onChange={(v) => setTweak('program', v)} />
      <TweakText label="Tagline" value={t.tagline}
        onChange={(v) => setTweak('tagline', v)} />

      <TweakSection label="Color" />
      <TweakColor label="Accent" value={t.accent}
        onChange={(v) => setTweak('accent', v)} />
      <TweakColor label="Paper" value={t.paper}
        onChange={(v) => setTweak('paper', v)} />
      <TweakColor label="Ink" value={t.ink}
        onChange={(v) => setTweak('ink', v)} />

      <TweakSection label="Type" />
      <TweakSlider label="Headline cap" value={t.headlineSize}
        min={120} max={240} step={4} unit="px"
        onChange={(v) => setTweak('headlineSize', v)} />

      <TweakSection label="Chrome" />
      <TweakToggle label="Progress bar" value={t.showProgressBar}
        onChange={(v) => setTweak('showProgressBar', v)} />
      <TweakToggle label="Reset button" value={t.showResetBtn}
        onChange={(v) => setTweak('showResetBtn', v)} />
    </TweaksPanel>
  );
}

const mountEl = document.createElement('div');
document.body.appendChild(mountEl);
ReactDOM.createRoot(mountEl).render(<App />);
