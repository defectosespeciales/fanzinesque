/* SPDX-License-Identifier: GPL-3.0-or-later
 * Fanzinesque — © 2026 DFX (defectosespeciales.com)
 */
/*
 * Interfaz del modo "Desde PDF o ZIP".
 */
window.FZ = window.FZ || {};

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const st = { source: null, file: null, results: null, running: false, cancel: false };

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
    const unidad = st.source.kind === 'pdf' ? 'páginas' : 'imágenes';
    const n = zines.length;
    let txt = `${st.source.name}: ${st.source.count} ${unidad}. Se ${n === 1 ? 'creará 1 fanzine' : `crearán ${n} fanzines`}`;
    if (n > 1) txt += ` (${FZ.batch.describePlan(zines)} páginas de contenido)`;
    txt += '.';
    if (mode() === 'pegable' && n === 1) txt += ' Cabe en un solo fanzine, así que no lleva páginas de pegado.';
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
    $('#batchFileText').textContent = `Abriendo ${file.name}…`;
    $('#batchDrop').classList.add('loading');
    updateSummary();
    try {
      st.source = await FZ.batch.openSource(file);
      $('#batchFileText').textContent = file.name;
      $('#batchDrop').classList.add('filled');
    } catch (e) {
      console.error(e);
      st.file = null;
      $('#batchFileText').textContent = 'Arrastra aquí un PDF o un ZIP con imágenes en vertical, o pulsa para elegirlo';
      $('#batchDrop').classList.remove('filled');
      alert(`No se ha podido abrir "${file.name}": ${e.message}`);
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
      if (e.message === 'cancelado') status.textContent = 'Cancelado.';
      else {
        console.error(e);
        status.textContent = '';
        alert('Algo ha fallado al crear los fanzines: ' + e.message);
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
    const unidad = st.source.kind === 'pdf' ? 'págs.' : 'imgs.';

    const h = document.createElement('h2');
    h.textContent = results.length === 1 ? '1 fanzine creado' : `${results.length} fanzines creados`;
    out.appendChild(h);

    if (results.length > 1) {
      const top = document.createElement('div');
      top.className = 'actions';
      top.appendChild(FZ.ui.button(`Descargar todos (ZIP con ${results.length} PNG)`, async () => {
        FZ.exporter.download(await FZ.batch.zipResults(results, base), `${base}.zip`);
      }, 'primary'));
      out.appendChild(top);
    }

    const grid = document.createElement('div');
    grid.className = 'batch-results';
    for (const r of results) {
      const fig = document.createElement('figure');
      const cap = document.createElement('figcaption');
      cap.textContent = `Fanzine ${r.number} · ${unidad} ${r.from + 1}–${r.to + 1}`;
      const img = document.createElement('img');
      img.className = 'sheet';
      img.src = r.preview;
      img.alt = `Fanzine ${r.number}`;
      const name = `${base}-${String(r.number).padStart(2, '0')}.png`;
      fig.append(cap, img, FZ.ui.button('Descargar PNG (300 ppp)', () => FZ.exporter.download(r.png, name)));
      grid.appendChild(fig);
    }
    out.appendChild(grid);

    const tip = document.createElement('p');
    tip.className = 'tip';
    tip.innerHTML = mode() === 'pegable' && results.length > 1
      ? 'Imprime cada PNG en A4 apaisado, al 100&nbsp;% y a 300&nbsp;ppp, y dobla cada fanzine como siempre. Después pega la última página de cada fanzine con la primera del siguiente: las dos llevan el mismo número.'
      : 'Imprime cada PNG en A4 apaisado, al 100&nbsp;% y a 300&nbsp;ppp, dobla cada fanzine como siempre y únelos con anillas o espiral.';
    tip.innerHTML += ` Mira las <a href="${$('#batchInstr').href}" target="_blank" rel="noopener">instrucciones</a> y cómo se dobla <a href="assets/instr-8p.svg" target="_blank" rel="noopener">cada fanzine de 8 páginas</a>.`;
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

  FZ.batchUI = { init, show, setFile, state: st };
})();
