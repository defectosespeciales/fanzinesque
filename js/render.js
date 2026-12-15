/*
 * Motor de imposición: sustituye a Imagick (pic.php) y a GD (flipbook.php).
 * Todo ocurre en el navegador con Canvas 2D; las imágenes no salen del dispositivo.
 */
window.FZ = window.FZ || {};

(function () {
  // Tamaño máximo de página entre todas las plantillas: lo usamos para reducir
  // las fotos al cargarlas y no guardar en memoria 16 fotos de 12 Mpx.
  const MAX_PAGE_W = 877;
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
   * (877 x 1240) en modo "recorte". Devuelve un canvas.
   */
  async function loadImage(file) {
    const bmp = await decodeFile(file);
    const w = bmp.width;
    const h = bmp.height;
    if (!w || !h) throw new Error('Imagen vacía');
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
   * Monta una hoja A4 (3508 x 2480) a partir de las páginas ya compuestas.
   * pages: array indexado desde 1 con un canvas por página.
   */
  function renderSheet(sheet, pages) {
    const canvas = makeCanvas(FZ.SHEET_W, FZ.SHEET_H);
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
    return canvas;
  }

  /**
   * Genera el zine completo.
   * slots: array (índice 0 = página 1) de { image: canvas|null, mode: string }.
   * Devuelve { pages: [null, canvas1, ...], sheets: [{label, canvas}] }.
   */
  function buildZine(template, slots) {
    const pages = [null];
    for (let i = 0; i < template.pages; i++) {
      const slot = slots[i] || {};
      pages.push(renderPage(slot.image || null, slot.mode || 'recorte', template.pageW, template.pageH));
    }
    const sheets = template.sheets.map((sheet) => ({
      label: sheet.label,
      canvas: renderSheet(sheet, pages)
    }));
    return { pages, sheets };
  }

  FZ.render = { makeCanvas, loadImage, renderPage, renderSheet, buildZine };
})();
