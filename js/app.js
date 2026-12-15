/* SPDX-License-Identifier: GPL-3.0-or-later
 * Fanzinesque — © 2026 DFX (defectosespeciales.com)
 */
/*
 * Interfaz de Fanzinesque (versión JavaScript, sin servidor).
 */
window.FZ = window.FZ || {};

(function () {
  const MAX_SLOTS = 16;
  const MODES = [
    ['recorte', 'Recortar y centrar'],
    ['ajustar-alto', 'Ajustar al alto'],
    ['ajustar-ancho', 'Ajustar al ancho']
  ];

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
    for (const t of Object.values(FZ.TEMPLATES)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'format' + (t.id === state.templateId ? ' active' : '');
      b.setAttribute('aria-pressed', t.id === state.templateId);
      b.innerHTML = (t.icon ? `<img src="${t.icon}" alt="">` : `<span class="format-icon" aria-hidden="true">${t.iconText}</span>`) + `<span>${t.name}</span>`;
      b.title = t.description;
      b.addEventListener('click', () => {
        if (state.templateId === t.id) return;
        state.templateId = t.id;
        clearResult();
        renderFormats();
        renderGrid();
      });
      nav.appendChild(b);
    }
    const batchBtn = document.createElement('button');
    batchBtn.type = 'button';
    const isBatch = state.templateId === 'batch';
    batchBtn.className = 'format' + (isBatch ? ' active' : '');
    batchBtn.setAttribute('aria-pressed', isBatch);
    batchBtn.innerHTML = '<img src="assets/flibropdf.png" alt=""><span>Desde PDF o ZIP</span>';
    batchBtn.title = 'Convierte un PDF A4 o un ZIP de imágenes en varios fanzines de 8 páginas';
    batchBtn.addEventListener('click', () => {
      if (state.templateId === 'batch') return;
      state.templateId = 'batch';
      clearResult();
      renderFormats();
    });
    nav.appendChild(batchBtn);

    $('#manual').hidden = isBatch;
    $('#batch').hidden = !isBatch;
    if (!isBatch) $('#instrucciones').href = template().instructions;
    if (isBatch) FZ.batchUI.show();
  }

  // ---------------------------------------------------------------------------
  // Rejilla de páginas
  // ---------------------------------------------------------------------------
  function pageLabel(i, total) {
    const custom = template().labels;
    if (custom && custom[i]) return `Pág. ${i} · ${custom[i]}`;
    if (i === 1) return 'Pág. 1 · portada';
    if (i === total) return `Pág. ${i} · contraportada`;
    return `Pág. ${i}`;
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
      zone.setAttribute('aria-label', `Imagen para la página ${i + 1}`);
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
        del.title = 'Quitar imagen';
        del.textContent = '×';
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          clearSlot(i);
        });
        zone.appendChild(del);
      } else {
        const txt = document.createElement('span');
        txt.className = 'txt';
        txt.textContent = slot.loading ? 'Cargando…' : `Arrastra o pulsa para añadir la imagen ${i + 1}`;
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
      select.setAttribute('aria-label', `Ajuste de la página ${i + 1}`);
      for (const [value, text] of MODES) {
        const o = document.createElement('option');
        o.value = value;
        o.textContent = text;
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
    $('#counter').textContent = `${filled} de ${t.pages} imágenes`;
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
    if (images.length < files.length) alert('Algunos archivos no son imágenes y se han ignorado.');

    let idx = start;
    for (const file of images) {
      if (onlyEmpty) while (idx < t.pages && state.slots[idx].image) idx++;
      if (idx >= t.pages) {
        alert('No hay más huecos libres: algunas imágenes no se han añadido.');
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
      alert(`No se ha podido abrir "${file.name}". Prueba con JPG o PNG.`);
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
    if (!confirm('¿Quitar todas las imágenes?')) return;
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
      alert('Espera a que terminen de cargar las imágenes.');
      return;
    }
    const missing = slots.filter((s) => !s.image).length;
    if (missing === t.pages) {
      alert('Añade al menos una imagen.');
      return;
    }
    if (missing && !confirm(`Faltan ${missing} imágenes. Esas páginas quedarán en blanco. ¿Continuar?`)) return;

    const btn = $('#crear');
    btn.disabled = true;
    btn.textContent = 'CREANDO…';
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

    try {
      state.result = FZ.render.buildZine(t, slots);
      showResult();
    } catch (e) {
      console.error(e);
      alert('Algo ha fallado al crear el zine: ' + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'CREAR ZINE';
    }
  }

  function showResult() {
    const t = template();
    const { sheets, pages } = state.result;
    const out = $('#result');
    out.innerHTML = '';
    out.hidden = false;

    const h = document.createElement('h2');
    h.textContent = 'Previsualización del zine';
    out.appendChild(h);

    const base = `fanzinesque-${t.id}-${stamp()}`;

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

      const suffix = sheet.label ? '-' + sheet.label.toLowerCase().replace(/\s+/g, '') : '';
      const b = button(`Descargar PNG${sheet.label ? ' ' + sheet.label : ''} (300 ppp)`, async () => {
        FZ.exporter.download(await FZ.exporter.sheetToPng(sheet.canvas), `${base}${suffix}.png`);
      });
      fig.appendChild(b);
    });

    const tip = document.createElement('p');
    tip.className = 'tip';
    tip.innerHTML = t.tip ? `${t.tip} Más detalles en las <a href="${t.instructions}" target="_blank" rel="noopener">instrucciones de doblado</a> de 8 páginas.` :
      (sheets.length > 1
        ? 'Imprime la <b>cara A</b> por un lado y la <b>cara B</b> por el otro de la misma hoja A4 (doble cara, volteo por el borde largo), al 100&nbsp;% y a 300&nbsp;ppp. '
        : 'Imprime en A4 apaisado, al 100&nbsp;% y a 300&nbsp;ppp (sin «ajustar a la página»). ') +
      `Luego sigue las <a href="${t.instructions}" target="_blank" rel="noopener">instrucciones de doblado y montaje</a>.`;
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
        alert('No se ha podido completar: ' + e.message);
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
