/* Fanzinesque
 * © DFX 2026
 */
/*
 * Motor de imposición: sustituye a Imagick (pic.php) y a GD (flipbook.php).
 * Todo ocurre en el navegador con Canvas 2D; las imágenes no salen del dispositivo.
 */
window.FZ = window.FZ || {};

(function () {
  // Tamaño máximo de página entre todas las plantillas y papeles (vertical 877 x 1240,
  // apaisada en A3 1216 x 860): lo usamos para reducir
  // las fotos al cargarlas y no guardar en memoria 16 fotos de 12 Mpx.
  const MAX_PAGE_W = 1216;
  const MAX_PAGE_H = 1240;

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  /**
   * Dibuja "src" escalado en "ctx" con buena calidad. Si la reducción es grande,
   * se hace por pasos de 1/2 para evitar el aliasing de algunos navegadores.
   */
  function drawScaled(ctx, src, dx, dy, dw, dh) {
    let cur = src;
    let cw = src.width;
    let ch = src.height;
    while (cw / 2 >= dw * 1.5 && ch / 2 >= dh * 1.5) {
      const nw = Math.round(cw / 2);
      const nh = Math.round(ch / 2);
      const step = makeCanvas(nw, nh);
      const sctx = step.getContext('2d');
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(cur, 0, 0, nw, nh);
      cur = step;
      cw = nw;
      ch = nh;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cur, dx, dy, dw, dh);
  }

  /** Abre un archivo de imagen respetando la orientación EXIF. */
  async function decodeFile(file) {
    if ('createImageBitmap' in window) {
      try {
        return await createImageBitmap(file, { imageOrientation: 'from-image' });
      } catch (e) {
        // Seguimos con el método clásico.
      }
    }
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /**
   * Carga una imagen y la reduce lo justo para cubrir la página más grande
   * (MAX_PAGE_W x MAX_PAGE_H) en modo "recorte". Devuelve un canvas.
   */
  async function loadImage(file) {
    const bmp = await decodeFile(file);
    const w = bmp.width;
    const h = bmp.height;
    if (!w || !h) throw new Error(FZ.t('err.emptyImage'));
    const cover = Math.max(MAX_PAGE_W / w, MAX_PAGE_H / h);
    const scale = Math.min(1, cover);
    const out = makeCanvas(w * scale, h * scale);
    const ctx = out.getContext('2d');
    drawScaled(ctx, bmp, 0, 0, out.width, out.height);
    if (bmp.close) bmp.close();
    return out;
  }

  /**
   * Compone una página (en su orientación de lectura) con uno de los tres modos
   * de ajuste del original:
   *   recorte        -> llena la página y centra (object-fit: cover)
   *   ajustar-alto   -> ocupa todo el alto, centrada en horizontal
   *   ajustar-ancho  -> ocupa todo el ancho, centrada en vertical
   */
  function renderPage(src, mode, w, h) {
    const page = makeCanvas(w, h);
    const ctx = page.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    if (!src) return page;

    const sw = src.width;
    const sh = src.height;
    let scale;
    if (mode === 'ajustar-alto') scale = h / sh;
    else if (mode === 'ajustar-ancho') scale = w / sw;
    else scale = Math.max(w / sw, h / sh); // recorte

    const dw = sw * scale;
    const dh = sh * scale;
    const dx = Math.trunc((w - dw) / 2);
    const dy = Math.trunc((h - dh) / 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    drawScaled(ctx, src, dx, dy, dw, dh);
    ctx.restore();
    return page;
  }

  /** Dibuja las marcas de corte y doblado (gris #333, 1 px, guiones 8/8). */
  function drawGuides(ctx, lines) {
    ctx.save();
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    ctx.setLineDash([8, 8]);
    ctx.lineCap = 'butt';
    for (const [x1, y1, x2, y2] of lines) {
      ctx.beginPath();
      // +0.5 para que una línea de 1 px caiga justo sobre un píxel.
      ctx.moveTo(x1 + 0.5, y1 + 0.5);
      ctx.lineTo(x2 + 0.5, y2 + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Monta una hoja (A4 de 3508 x 2480 salvo que indique otro tamaño) a partir de las páginas ya compuestas.
   * pages: array indexado desde 1 con un canvas por página.
   */
  function renderSheet(sheet, pages) {
    const canvas = makeCanvas(sheet.w || FZ.SHEET_W, sheet.h || FZ.SHEET_H);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const [x, y, pageNum, angle] of sheet.cells) {
      const page = pages[pageNum];
      if (!page) continue;
      ctx.save();
      ctx.translate(x + sheet.cellW / 2, y + sheet.cellH / 2);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.drawImage(page, -page.width / 2, -page.height / 2);
      ctx.restore();
    }

    drawGuides(ctx, sheet.lines);
    if (sheet.cutLines) drawCutLines(ctx, sheet.cutLines);
    return canvas;
  }

  /** Línea de corte principal, más visible: negra, 5 px, guiones largos y tijera. */
  function drawCutLines(ctx, lines) {
    ctx.save();
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';
    ctx.setLineDash([36, 16]);
    for (const cut of lines) {
      const [x1, y1, x2, y2] = cut.line || cut;
      // Por defecto el rótulo va debajo de la línea, a la izquierda.
      const at = cut.label === undefined ? [x1 + 40, y1 + 12] : cut.label;
      if (cut.halo) {
        // Fondo blanco para que el corte se vea también sobre imágenes oscuras.
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = cut.halo;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.lineWidth = cut.width || 5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      if (!at) continue;
      ctx.font = 'bold 44px "Segoe UI Symbol", "Apple Symbols", "DejaVu Sans", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      const label = FZ.t('print.cut');
      const w = ctx.measureText(label).width;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      // Dentro de una página rayada: no toca ninguna imagen.
      ctx.fillRect(at[0], at[1], w + 20, 52);
      ctx.restore();
      ctx.fillText(label, at[0] + 10, at[1] + 26);
    }
    ctx.restore();
  }

  /**
   * Página de pegado rayada (para formatos que unen dos minifanzines).
   * lines: textos que se escriben en el centro (vacío = solo rayas).
   */
  function renderHatchedGluePage(w, h, lines) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.strokeStyle = '#b8b8b8';
    ctx.lineWidth = 4;
    for (let x = -h; x < w + h; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x + h, 0);
      ctx.stroke();
    }
    ctx.restore();
    if (!lines.length) return c;

    const size = Math.round(Math.min(w, h) * 0.075);
    ctx.font = `bold ${size}px "Courier New", Courier, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lh = size * 1.35;
    const boxW = Math.max(...lines.map((t) => ctx.measureText(t).width)) + size * 1.5;
    const boxH = lh * lines.length + size;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect((w - boxW) / 2, (h - boxH) / 2, boxW, boxH);
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 3;
    ctx.strokeRect((w - boxW) / 2, (h - boxH) / 2, boxW, boxH);
    ctx.fillStyle = '#222222';
    lines.forEach((t, i) => {
      if (i > 0) ctx.font = `${Math.round(size * 0.8)}px "Courier New", Courier, monospace`;
      ctx.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lh);
    });
    return c;
  }

  /**
   * Genera el zine completo.
   * slots: array (índice 0 = página 1) de { image: canvas|null, mode: string }.
   * Devuelve { pages: [null, canvas1, ...], sheets: [{id, label, canvas}] }.
   */
  function buildZine(template, slots) {
    const pages = [null];
    for (let i = 0; i < template.pages; i++) {
      const slot = slots[i] || {};
      pages.push(renderPage(slot.image || null, slot.mode || 'recorte', template.pageW, template.pageH));
    }
    // Páginas fijas de pegado (no las rellena el usuario).
    for (const [key, lines] of Object.entries(template.gluePages || {})) {
      pages[key] = renderHatchedGluePage(template.pageW, template.pageH, lines);
    }
    const sheets = template.sheets.map((sheet) => ({
      id: sheet.id || '',
      label: sheet.label,
      canvas: renderSheet(sheet, pages)
    }));
    return { pages, sheets };
  }

  FZ.render = { makeCanvas, loadImage, renderPage, renderSheet, buildZine, renderHatchedGluePage };
})();
