/* Fanzinesque
 * © DFX 2026
 */
/*
 * Interfaz de Fanzinesque (versión JavaScript, sin servidor).
 */
window.FZ = window.FZ || {};

(function () {
  const MAX_SLOTS = Math.max(...Object.values(FZ.TEMPLATES).map((t) => t.pages));
  const MODES = ['recorte', 'ajustar-alto', 'ajustar-ancho'];
  const t_ = (key, params) => FZ.t(key, params);

  const state = {
    templateId: '8p',
    slots: Array.from({ length: MAX_SLOTS }, () => ({ file: null, image: null, thumb: null, mode: 'recorte', loading: false })),
    result: null
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const template = () => FZ.TEMPLATES[state.templateId] || FZ.TEMPLATES['8p'];
  const defaultMode = () => ($('input[name="modo-ajuste"]:checked') || {}).value || 'recorte';

  // ---------------------------------------------------------------------------
  // Selector de formato
  // ---------------------------------------------------------------------------
  function renderFormats() {
    const nav = $('#formats');
    nav.innerHTML = '';
    const isBatch = state.templateId === 'batch';
    for (const t of Object.values(FZ.TEMPLATES)) {
      if (t.parent) continue; // se elige dentro del apartado de su plantilla "parent"
      const active = t.id === state.templateId || t.id === template().parent;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'format' + (active ? ' active' : '');
      b.setAttribute('aria-pressed', active);
      b.innerHTML = (t.icon ? `<img src="${t.icon}" alt="">` : `<span class="format-icon" aria-hidden="true">${t.iconText}</span>`) + `<span>${t.name}</span>`;
      b.title = t.description;
      b.addEventListener('click', () => {
        if (active) return;
        state.templateId = t.id;
        clearResult();
        renderFormats();
        renderGrid();
      });
      nav.appendChild(b);
    }
    const batchBtn = document.createElement('button');
    batchBtn.type = 'button';
    batchBtn.className = 'format' + (isBatch ? ' active' : '');
    batchBtn.setAttribute('aria-pressed', isBatch);
    batchBtn.innerHTML = `<img src="assets/flibropdf.png" alt=""><span>${t_('fmt.batch.name')}</span>`;
    batchBtn.title = t_('fmt.batch.desc');
    batchBtn.addEventListener('click', () => {
      if (state.templateId === 'batch') return;
      state.templateId = 'batch';
      clearResult();
      renderFormats();
    });
    nav.appendChild(batchBtn);

    $('#manual').hidden = isBatch;
    $('#batch').hidden = !isBatch;
    if (!isBatch) {
      const t = template();
      $('#instrucciones').href = t.instructions;
      $('#formatNote').hidden = !t.note;
      $('#formatNote').innerHTML = t.note || '';
      renderVariants(t);
    }
    if (isBatch) FZ.batchUI.show();
  }

  /** Opciones dentro de un mismo apartado (por ejemplo, 14 páginas o dos fanzines de 8). */
  function renderVariants(t) {
    const box = $('#variants');
    const ids = (t.parent ? FZ.TEMPLATES[t.parent] : t).variants || [];
    box.querySelectorAll('label').forEach((l) => l.remove());
    box.hidden = !ids.length;
    for (const id of ids) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'variante';
      radio.value = id;
      radio.checked = id === t.id;
      radio.addEventListener('change', () => {
        state.templateId = id;
        clearResult();
        renderFormats();
        renderGrid();
        $('#variants input:checked').focus();
      });
      const text = document.createElement('span');
      text.innerHTML = FZ.TEMPLATES[id].variantLabel;
      label.append(radio, ' ', text);
      box.appendChild(label);
    }
  }

  // ---------------------------------------------------------------------------
  // Rejilla de páginas
  // ---------------------------------------------------------------------------
  function pageLabel(i, total) {
    const custom = template().labels;
    const page = t_('page', { n: i });
    if (custom && custom[i]) return `${page} · ${custom[i]}`;
    if (i === 1) return `${page} · ${t_('page.cover')}`;
    if (i === total) return `${page} · ${t_('page.back')}`;
    return page;
  }

  function renderGrid() {
    const t = template();
    const grid = $('#pages');
    grid.innerHTML = '';
    grid.style.setProperty('--ratio', `${t.pageW} / ${t.pageH}`);

    for (let i = 0; i < t.pages; i++) {
      const slot = state.slots[i];
      const cell = document.createElement('div');
      cell.className = 'cell';

      const zone = document.createElement('div');
      zone.className = 'dropzone ' + slot.mode + (slot.thumb ? ' filled' : '') + (slot.loading ? ' loading' : '');
      zone.tabIndex = 0;
      zone.dataset.index = i;
      zone.setAttribute('role', 'button');
      zone.setAttribute('aria-label', t_('page.aria', { n: i + 1 }));
      zone.draggable = !!slot.thumb;

      if (slot.thumb) {
        const img = document.createElement('img');
        img.src = slot.thumb;
        img.alt = '';
        img.draggable = false;
        zone.appendChild(img);

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'remove';
        del.title = t_('page.remove');
        del.setAttribute('aria-label', t_('page.remove'));
        del.textContent = '×';
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          clearSlot(i);
        });
        zone.appendChild(del);
      } else {
        const txt = document.createElement('span');
        txt.className = 'txt';
        txt.textContent = slot.loading ? t_('page.loading') : t_('page.drop', { n: i + 1 });
        zone.appendChild(txt);
      }

      const num = document.createElement('span');
      num.className = 'num';
      num.textContent = i + 1;
      zone.appendChild(num);

      zone.addEventListener('click', () => pickFiles(i, false));
      zone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pickFiles(i, false);
        }
      });
      zone.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/x-fz-slot', String(i));
        e.dataTransfer.effectAllowed = 'move';
      });
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('over');
      });
      zone.addEventListener('dragleave', () => zone.classList.remove('over'));
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove('over');
        const from = e.dataTransfer.getData('text/x-fz-slot');
        if (from !== '') {
          swapSlots(Number(from), i);
        } else if (e.dataTransfer.files.length) {
          addFiles([...e.dataTransfer.files], i, false);
        }
      });

      const label = document.createElement('div');
      label.className = 'cell-label';
      label.textContent = pageLabel(i + 1, t.pages);

      const select = document.createElement('select');
      select.className = 'mode';
      select.setAttribute('aria-label', t_('page.mode.aria', { n: i + 1 }));
      for (const value of MODES) {
        const o = document.createElement('option');
        o.value = value;
        o.textContent = t_('mode.' + value);
        o.selected = value === slot.mode;
        select.appendChild(o);
      }
      select.addEventListener('change', () => {
        slot.mode = select.value;
        slot.custom = true;
        clearResult();
        renderGrid();
      });

      cell.append(zone, label, select);
      grid.appendChild(cell);
    }
    updateCounter();
  }

  function updateCounter() {
    const t = template();
    const filled = state.slots.slice(0, t.pages).filter((s) => s.image).length;
    $('#counter').textContent = t_('counter', { a: filled, b: t.pages });
  }

  // ---------------------------------------------------------------------------
  // Gestión de imágenes
  // ---------------------------------------------------------------------------
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.gif,.avif,.heic,.heif';
  fileInput.hidden = true;
  let pickTarget = { index: 0, onlyEmpty: false };
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) addFiles([...fileInput.files], pickTarget.index, pickTarget.onlyEmpty);
    fileInput.value = '';
  });

  function pickFiles(index, onlyEmpty) {
    pickTarget = { index, onlyEmpty };
    fileInput.multiple = true;
    fileInput.click();
  }

  /**
   * Coloca las imágenes empezando en "start". Con onlyEmpty, salta los huecos ya
   * ocupados (botón "Añadir varias"); si no, sobrescribe en orden.
   */
  function addFiles(files, start, onlyEmpty) {
    const t = template();
    const images = files.filter((f) => !f.type || f.type.startsWith('image/') || /\.(heic|heif|avif)$/i.test(f.name));
    if (images.length < files.length) alert(t_('alert.notImages'));

    let idx = start;
    for (const file of images) {
      if (onlyEmpty) while (idx < t.pages && state.slots[idx].image) idx++;
      if (idx >= t.pages) {
        alert(t_('alert.noSlots'));
        break;
      }
      loadIntoSlot(idx, file);
      idx++;
    }
  }

  async function loadIntoSlot(i, file) {
    const slot = state.slots[i];
    const wasEmpty = !slot.image;
    slot.loading = true;
    clearResult();
    renderGrid();
    try {
      const image = await FZ.render.loadImage(file);
      const thumbCanvas = FZ.render.renderPage(image, 'ajustar-ancho', 300, Math.round((300 * image.height) / image.width));
      const thumbBlob = await FZ.exporter.canvasToBlob(thumbCanvas, 'image/jpeg', 0.85);
      if (slot.thumb) URL.revokeObjectURL(slot.thumb);
      slot.file = file;
      slot.image = image;
      slot.thumb = URL.createObjectURL(thumbBlob);
      if (wasEmpty && !slot.custom) slot.mode = defaultMode();
    } catch (e) {
      console.error(e);
      alert(t_('alert.cantOpen', { name: file.name }));
    } finally {
      slot.loading = false;
      renderGrid();
    }
  }

  function clearSlot(i) {
    const slot = state.slots[i];
    if (slot.thumb) URL.revokeObjectURL(slot.thumb);
    state.slots[i] = { file: null, image: null, thumb: null, mode: defaultMode(), loading: false };
    clearResult();
    renderGrid();
  }

  function swapSlots(a, b) {
    if (a === b) return;
    [state.slots[a], state.slots[b]] = [state.slots[b], state.slots[a]];
    clearResult();
    renderGrid();
  }

  function resetAll() {
    if (!confirm(t_('confirm.reset'))) return;
    for (let i = 0; i < MAX_SLOTS; i++) {
      if (state.slots[i].thumb) URL.revokeObjectURL(state.slots[i].thumb);
      state.slots[i] = { file: null, image: null, thumb: null, mode: defaultMode(), loading: false };
    }
    clearResult();
    renderGrid();
  }

  function applyModeToAll() {
    const mode = defaultMode();
    state.slots.forEach((s) => (s.mode = mode));
    clearResult();
    renderGrid();
  }

  // ---------------------------------------------------------------------------
  // Crear zine y resultados
  // ---------------------------------------------------------------------------
  function clearResult() {
    state.result = null;
    const out = $('#result');
    out.innerHTML = '';
    out.hidden = true;
  }

  function stamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  }

  async function createZine() {
    const t = template();
    const slots = state.slots.slice(0, t.pages);
    if (slots.some((s) => s.loading)) {
      alert(t_('alert.wait'));
      return;
    }
    const missing = slots.filter((s) => !s.image).length;
    if (missing === t.pages) {
      alert(t_('alert.addOne'));
      return;
    }
    if (missing && !confirm(t_('confirm.missing', { n: missing }))) return;

    const btn = $('#crear');
    btn.disabled = true;
    btn.textContent = t_('creating');
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

    try {
      state.result = { ...FZ.render.buildZine(t, slots), slots };
      showResult();
    } catch (e) {
      console.error(e);
      alert(t_('alert.failed') + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = t_('create');
    }
  }

  /** Vuelve a componer la hoja al tamaño de "paper" y devuelve el PNG, sin dejar los lienzos en memoria. */
  async function paperPng(t, slots, sheetIndex, paper) {
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    const { pages, sheets } = FZ.render.buildZine(FZ.scaleTemplate(t, paper.cellW, paper.cellH), slots);
    const free = (c) => { if (c) c.width = c.height = 0; };
    Object.values(pages).forEach(free);
    try {
      return await FZ.exporter.sheetToPng(sheets[sheetIndex].canvas, paper.dpi);
    } finally {
      sheets.forEach((s) => free(s.canvas));
    }
  }

  function showResult() {
    const t = template();
    const { sheets, slots } = state.result;
    const out = $('#result');
    out.innerHTML = '';
    out.hidden = false;

    const h = document.createElement('h2');
    h.textContent = t_('result.title');
    out.appendChild(h);

    const base = `fanzinesque-${t.id}-${stamp()}`;

    // Un solo PDF por fanzine, aunque la impresión lleve dos hojas.
    const pdfButton = button(t_('download.pdf'), async () => {
      FZ.exporter.download(await FZ.pdf.fromSlots(t, slots), `${base}.pdf`);
    });
    const pdfHint = document.createElement('p');
    pdfHint.className = 'hint';
    pdfHint.textContent = t_('download.pdf.hint');

    sheets.forEach((sheet, i) => {
      const fig = document.createElement('figure');
      if (sheet.label) {
        const cap = document.createElement('figcaption');
        cap.textContent = sheet.label;
        fig.appendChild(cap);
      }
      sheet.canvas.className = 'sheet';
      fig.appendChild(sheet.canvas);
      out.appendChild(fig);

      const suffix = sheet.id ? '-' + sheet.id : '';
      const row = document.createElement('div');
      row.className = 'actions';
      fig.appendChild(row);
      if (t.papers) {
        for (const paper of t.papers) {
          const key = 'download.' + paper.id + (paper.recommended ? '.rec' : '');
          row.appendChild(button(t_(key), async () => {
            const blob = paper.cellW ? await paperPng(t, slots, i, paper) : await FZ.exporter.sheetToPng(sheet.canvas, paper.dpi);
            FZ.exporter.download(blob, `${base}${suffix}-${paper.id}.png`);
          }));
        }
        return;
      }

      row.appendChild(button(sheet.label ? t_('download.pngSide', { side: sheet.label }) : t_('download.png'), async () => {
        FZ.exporter.download(await FZ.exporter.sheetToPng(sheet.canvas), `${base}${suffix}.png`);
      }));
    });

    // Con una hoja, el PDF va junto a los PNG; con dos, en su propia fila debajo de ambas.
    let pdfRow = out.querySelector('.actions');
    if (sheets.length > 1) {
      pdfRow = document.createElement('div');
      pdfRow.className = 'actions';
      out.appendChild(pdfRow);
    }
    pdfRow.appendChild(pdfButton);
    pdfRow.after(pdfHint);

    const tip = document.createElement('p');
    tip.className = 'tip';
    const href = t.instructions;
    tip.innerHTML = t.tip ? `${t.tip} ${t_('tip.see', { href })}` :
      t_(sheets.length > 1 ? 'tip.duplex' : 'tip.single') + t_('tip.follow', { href });
    out.appendChild(tip);

    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function button(text, onClick, cls = '') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + cls;
    b.textContent = text;
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        await onClick();
      } catch (e) {
        console.error(e);
        alert(t_('alert.cantDo') + e.message);
      } finally {
        b.disabled = false;
      }
    });
    return b;
  }

  // ---------------------------------------------------------------------------
  // Arranque
  // ---------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(fileInput);
    FZ.i18n.applyDom();
    document.querySelectorAll('[data-lang]').forEach((b) =>
      b.addEventListener('click', () => FZ.i18n.setLang(b.dataset.lang)));
    // Al cambiar de idioma se rehace la interfaz y se borran los resultados,
    // porque las marcas impresas (CORTAR, PEGAR AQUÍ…) van en el idioma elegido.
    FZ.i18n.onChange(() => {
      clearResult();
      FZ.batchUI.refreshLang();
      renderFormats();
      if (state.templateId !== 'batch') renderGrid();
    });
    renderFormats();
    renderGrid();

    $('#crear').addEventListener('click', createZine);
    $('#reset').addEventListener('click', resetAll);
    $('#varias').addEventListener('click', () => pickFiles(0, true));
    $('#aplicar').addEventListener('click', applyModeToAll);

    FZ.batchUI.init();

    // Soltar archivos en cualquier parte de la página.
    document.addEventListener('dragover', (e) => e.preventDefault());
    document.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!e.dataTransfer.files.length) return;
      if (state.templateId === 'batch') FZ.batchUI.setFile(e.dataTransfer.files[0]);
      else addFiles([...e.dataTransfer.files], 0, true);
    });
  });

  FZ.state = state;
  FZ.ui = { button, stamp, clearResult };
})();
