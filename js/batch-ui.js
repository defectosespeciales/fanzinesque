/* Fanzinesque
 * © DFX 2026
 */
/*
 * Interfaz del modo "Desde PDF o ZIP".
 */
window.FZ = window.FZ || {};

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const st = { source: null, file: null, results: null, running: false, cancel: false };

  const t_ = (key, params) => FZ.t(key, params);
  const mode = () => ($('input[name="encuadernacion"]:checked') || {}).value || 'anillable';

  function updateSummary() {
    $('#batchInstr').href = mode() === 'pegable' ? 'assets/instr-pegables.svg' : 'assets/instr-anillables.svg';
    const box = $('#batchSummary');
    if (!st.source) {
      box.textContent = '';
      $('#batchCrear').disabled = true;
      return;
    }
    const zines = FZ.batch.plan(st.source.count, mode());
    const n = zines.length;
    const params = {
      name: st.source.name,
      count: st.source.count,
      unit: t_(st.source.kind === 'pdf' ? 'batch.unit.pdf' : 'batch.unit.zip'),
      n,
      plan: n > 1 ? FZ.batch.describePlan(zines) : ''
    };
    let txt = t_(n === 1 ? 'batch.summary.one' : 'batch.summary.many', params);
    if (mode() === 'pegable' && n === 1) txt += t_('batch.summary.single');
    box.textContent = txt;
    $('#batchCrear').disabled = st.running;
  }

  async function setFile(file) {
    if (st.running) return;
    FZ.ui.clearResult();
    st.results = null;
    if (st.source) st.source.close();
    st.source = null;
    st.file = file;
    $('#batchFileText').textContent = t_('batch.opening', { name: file.name });
    $('#batchDrop').classList.add('loading');
    updateSummary();
    try {
      st.source = await FZ.batch.openSource(file);
      $('#batchFileText').textContent = file.name;
      $('#batchDrop').classList.add('filled');
    } catch (e) {
      console.error(e);
      st.file = null;
      $('#batchFileText').textContent = t_('batch.drop');
      $('#batchDrop').classList.remove('filled');
      alert(t_('batch.cantOpen', { name: file.name, msg: e.message }));
    } finally {
      $('#batchDrop').classList.remove('loading');
      updateSummary();
    }
  }

  async function run() {
    if (!st.source || st.running) return;
    st.running = true;
    st.cancel = false;
    FZ.ui.clearResult();
    const btn = $('#batchCrear');
    const bar = $('#batchProgress');
    const status = $('#batchStatus');
    btn.disabled = true;
    $('#batchCancel').hidden = false;
    bar.hidden = false;
    bar.value = 0;
    try {
      st.results = await FZ.batch.build(st.source, mode(), (done, total, text) => {
        bar.max = total;
        bar.value = done;
        status.textContent = text;
      }, () => st.cancel);
      status.textContent = '';
      showResults();
    } catch (e) {
      if (e.message === 'cancelado') status.textContent = t_('batch.cancelled');
      else {
        console.error(e);
        status.textContent = '';
        alert(t_('batch.failed') + e.message);
      }
    } finally {
      st.running = false;
      btn.disabled = false;
      bar.hidden = true;
      $('#batchCancel').hidden = true;
    }
  }

  function showResults() {
    const out = $('#result');
    out.innerHTML = '';
    out.hidden = false;
    const results = st.results;
    const base = `fanzinesque-${mode() === 'pegable' ? 'pegables' : 'anillables'}-${FZ.ui.stamp()}`;
    const capKey = st.source.kind === 'pdf' ? 'batch.caption.pdf' : 'batch.caption.zip';

    const h = document.createElement('h2');
    h.textContent = t_(results.length === 1 ? 'batch.done.one' : 'batch.done.many', { n: results.length });
    out.appendChild(h);

    // De un ZIP de imágenes también se puede sacar un PDF para compartir (si la fuente ya es un PDF, sobra).
    const source = st.source;
    const withPdf = source.kind === 'zip';
    const top = document.createElement('div');
    top.className = 'actions';
    if (results.length > 1) {
      top.appendChild(FZ.ui.button(t_('batch.zipAll', { n: results.length }), async () => {
        FZ.exporter.download(await FZ.batch.zipResults(results, base), `${base}.zip`);
      }, 'primary'));
    }
    if (withPdf) {
      const { pageW, pageH } = FZ.TEMPLATES['8p'];
      top.appendChild(FZ.ui.button(t_('download.pdf'), async () => {
        FZ.exporter.download(await FZ.pdf.fromSource(source, pageW, pageH), `${base}.pdf`);
      }));
    }
    if (top.children.length) out.appendChild(top);
    if (withPdf) {
      const hint = document.createElement('p');
      hint.className = 'hint';
      hint.textContent = t_('download.pdf.hint');
      out.appendChild(hint);
    }

    const grid = document.createElement('div');
    grid.className = 'batch-results';
    for (const r of results) {
      const fig = document.createElement('figure');
      const cap = document.createElement('figcaption');
      cap.textContent = t_(capKey, { n: r.number, a: r.from + 1, b: r.to + 1 });
      const img = document.createElement('img');
      img.className = 'sheet';
      img.src = r.preview;
      img.alt = `Fanzine ${r.number}`;
      const name = `${base}-${String(r.number).padStart(2, '0')}.png`;
      fig.append(cap, img, FZ.ui.button(t_('download.png'), () => FZ.exporter.download(r.png, name)));
      grid.appendChild(fig);
    }
    out.appendChild(grid);

    const tip = document.createElement('p');
    tip.className = 'tip';
    tip.innerHTML = t_(mode() === 'pegable' && results.length > 1 ? 'batch.tip.glue' : 'batch.tip.ring') +
      t_('batch.tip.more', { href: $('#batchInstr').getAttribute('href') });
    out.appendChild(tip);
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function init() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.zip,application/pdf,application/zip';
    input.hidden = true;
    document.body.appendChild(input);
    input.addEventListener('change', () => {
      if (input.files[0]) setFile(input.files[0]);
      input.value = '';
    });

    const drop = $('#batchDrop');
    drop.addEventListener('click', () => !st.running && input.click());
    drop.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!st.running) input.click();
      }
    });
    drop.addEventListener('dragover', (e) => {
      e.preventDefault();
      drop.classList.add('over');
    });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      drop.classList.remove('over');
      if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
    });

    document.querySelectorAll('input[name="encuadernacion"]').forEach((r) =>
      r.addEventListener('change', () => {
        FZ.ui.clearResult();
        st.results = null;
        updateSummary();
      })
    );
    $('#batchCrear').addEventListener('click', run);
    $('#batchCancel').addEventListener('click', () => (st.cancel = true));
    updateSummary();
  }

  function show() {
    if (st.results) showResults();
  }

  /** Tras cambiar de idioma: los PNG ya creados llevan las marcas en el idioma anterior. */
  function refreshLang() {
    st.results = null;
    if (st.file && st.source) $('#batchFileText').textContent = st.file.name;
    updateSummary();
  }

  FZ.batchUI = { init, show, setFile, refreshLang, state: st };
})();
