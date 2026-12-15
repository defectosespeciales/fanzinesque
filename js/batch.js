/* SPDX-License-Identifier: GPL-3.0-or-later
 * Fanzinesque — © 2026 DFX (defectosespeciales.com)
 */
/*
 * Modo "Desde PDF o ZIP": convierte un PDF A4 o un ZIP de imágenes verticales en
 * varios fanzines de 8 páginas, anillables o pegables entre sí.
 */
window.FZ = window.FZ || {};

(function () {
  const PAGES_PER_ZINE = 8;
  const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;

  // ---------------------------------------------------------------------------
  // Lectura de la fuente
  // ---------------------------------------------------------------------------
  let workerReady = null;

  /** pdf.js necesita su worker. Desde file:// no se pueden crear workers, así que
   *  cargamos el worker en el hilo principal (pdf.js lo detecta solo). */
  function ensurePdfWorker() {
    if (workerReady) return workerReady;
    const src = 'vendor/pdf.worker.min.js';
    if (location.protocol === 'file:') {
      workerReady = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = () => reject(new Error('No se pudo cargar el lector de PDF'));
        document.head.appendChild(s);
      });
    } else {
      pdfjsLib.GlobalWorkerOptions.workerSrc = src;
      workerReady = Promise.resolve();
    }
    return workerReady;
  }

  async function openPdf(file) {
    if (typeof pdfjsLib === 'undefined') throw new Error('No se pudo cargar el lector de PDF');
    await ensurePdfWorker();
    const data = new Uint8Array(await file.arrayBuffer());
    const doc = await pdfjsLib.getDocument({ data, isEvalSupported: false, disableFontFace: false }).promise;
    return {
      kind: 'pdf',
      name: file.name,
      count: doc.numPages,
      /** Devuelve un canvas con la página i (0..count-1) al tamaño justo para recortar. */
      async getPage(i, pageW, pageH) {
        const page = await doc.getPage(i + 1);
        const vp1 = page.getViewport({ scale: 1 });
        const scale = Math.max(pageW / vp1.width, pageH / vp1.height);
        const vp = page.getViewport({ scale });
        const canvas = FZ.render.makeCanvas(vp.width, vp.height);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        page.cleanup();
        return canvas;
      },
      close() { doc.destroy(); }
    };
  }

  function unzipAsync(data) {
    return new Promise((resolve, reject) => {
      fflate.unzip(data, {
        filter: (f) => IMAGE_RE.test(f.name) && !/(^|\/)(__MACOSX|\.)/.test(f.name)
      }, (err, files) => (err ? reject(err) : resolve(files)));
    });
  }

  const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', bmp: 'image/bmp' };

  async function openZip(file) {
    if (typeof fflate === 'undefined') throw new Error('No se pudo cargar el lector de ZIP');
    const files = await unzipAsync(new Uint8Array(await file.arrayBuffer()));
    const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
    const names = Object.keys(files).sort(collator.compare);
    if (!names.length) throw new Error('El ZIP no contiene imágenes JPG, PNG o WebP.');
    return {
      kind: 'zip',
      name: file.name,
      count: names.length,
      names,
      async getPage(i) {
        const name = names[i];
        const ext = name.split('.').pop().toLowerCase();
        const blob = new Blob([files[name]], { type: MIME[ext] || '' });
        return FZ.render.loadImage(blob);
      },
      close() {}
    };
  }

  function openSource(file) {
    if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') return openPdf(file);
    if (/\.zip$/i.test(file.name) || /zip/.test(file.type)) return openZip(file);
    return Promise.reject(new Error('Sube un archivo PDF o ZIP.'));
  }

  // ---------------------------------------------------------------------------
  // Reparto en fanzines
  // ---------------------------------------------------------------------------
  const content = (index) => ({ type: 'content', index });
  const blank = () => ({ type: 'blank' });
  const glue = (number, toZine, side) => ({ type: 'glue', number, toZine, side });

  function pad(pages) {
    while (pages.length < PAGES_PER_ZINE) pages.push(blank());
    return pages;
  }

  /**
   * Devuelve un array de fanzines; cada fanzine es { pages: [8 entradas], from, to }.
   * mode: 'anillable' | 'pegable'
   */
  function plan(count, mode) {
    const zines = [];
    let next = 0;
    const take = (n) => {
      const out = [];
      for (let k = 0; k < n && next < count; k++) out.push(content(next++));
      return out;
    };

    if (mode !== 'pegable' || count <= PAGES_PER_ZINE) {
      while (next < count) {
        const from = next;
        const pages = pad(take(PAGES_PER_ZINE));
        zines.push({ pages, from, to: next - 1 });
      }
      return zines;
    }

    // Pegables: 7 + 6 + 6 + ... + 7 (el último con lo que quede, hasta 7).
    let from = next;
    zines.push({ pages: [...take(7), null], from, to: next - 1 });
    while (count - next > 7) {
      from = next;
      zines.push({ pages: [null, ...take(6), null], from, to: next - 1 });
    }
    from = next;
    const last = [null, ...take(7)];
    zines.push({ pages: pad(last), from, to: next - 1 });

    // Rellenar las páginas de pegado. La unión j va entre el fanzine j y el j+1.
    zines.forEach((z, k) => {
      const n = k + 1;
      if (k > 0) z.pages[0] = glue(k, k, 'prev');
      if (k < zines.length - 1) z.pages[PAGES_PER_ZINE - 1] = glue(n, n + 1, 'next');
    });
    return zines;
  }

  function describePlan(zines) {
    return zines.map((z) => z.pages.filter((p) => p.type === 'content').length).join(' + ');
  }

  // ---------------------------------------------------------------------------
  // Página de pegado
  // ---------------------------------------------------------------------------
  function renderGluePage(entry, w, h) {
    const c = FZ.render.makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Marco discontinuo: zona de cola.
    ctx.save();
    ctx.strokeStyle = '#999999';
    ctx.lineWidth = 4;
    ctx.setLineDash([24, 16]);
    ctx.strokeRect(50, 50, w - 100, h - 100);
    ctx.restore();

    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.26;

    ctx.fillStyle = '#222222';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 64px "Courier New", Courier, monospace';
    ctx.fillText('PEGAR AQUÍ', cx, cy - r - 110);

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#222222';
    ctx.stroke();

    ctx.font = `bold ${Math.round(r * 1.1)}px "Courier New", Courier, monospace`;
    ctx.fillText(String(entry.number), cx, cy + r * 0.05);

    ctx.font = '40px "Courier New", Courier, monospace';
    const lines = entry.side === 'next'
      ? ['con la primera página', `del fanzine ${entry.toZine}`]
      : ['con la última página', `del fanzine ${entry.toZine}`];
    lines.forEach((t, i) => ctx.fillText(t, cx, cy + r + 90 + i * 52));
    return c;
  }

  // ---------------------------------------------------------------------------
  // Generación
  // ---------------------------------------------------------------------------
  /**
   * Genera todos los fanzines. Llama a onProgress(hechas, total, texto).
   * Devuelve [{ number, from, to, contentCount, png: Blob, preview: dataURL }].
   */
  async function build(source, mode, onProgress, isCancelled) {
    const t = FZ.TEMPLATES['8p'];
    const zines = plan(source.count, mode);
    const results = [];
    let done = 0;

    for (let k = 0; k < zines.length; k++) {
      const z = zines[k];
      const pages = [null];
      for (const entry of z.pages) {
        if (isCancelled && isCancelled()) throw new Error('cancelado');
        if (entry.type === 'content') {
          onProgress(done, source.count, `Fanzine ${k + 1} de ${zines.length}: página ${entry.index + 1} de ${source.count}`);
          const src = await source.getPage(entry.index, t.pageW, t.pageH);
          pages.push(FZ.render.renderPage(src, 'recorte', t.pageW, t.pageH));
          src.width = src.height = 0; // liberar memoria
          done++;
        } else if (entry.type === 'glue') {
          pages.push(renderGluePage(entry, t.pageW, t.pageH));
        } else {
          pages.push(FZ.render.renderPage(null, 'recorte', t.pageW, t.pageH));
        }
      }
      onProgress(done, source.count, `Fanzine ${k + 1} de ${zines.length}: guardando PNG…`);
      const sheet = FZ.render.renderSheet(t.sheets[0], pages);
      const png = await FZ.exporter.sheetToPng(sheet);
      const prev = FZ.render.makeCanvas(700, Math.round((700 * sheet.height) / sheet.width));
      prev.getContext('2d').drawImage(sheet, 0, 0, prev.width, prev.height);
      results.push({
        number: k + 1,
        from: z.from,
        to: z.to,
        contentCount: z.pages.filter((p) => p.type === 'content').length,
        png,
        preview: prev.toDataURL('image/jpeg', 0.85)
      });
      sheet.width = sheet.height = 0;
      // Ceder el hilo para que la interfaz respire.
      await new Promise((r) => setTimeout(r, 0));
    }
    onProgress(source.count, source.count, 'Listo');
    return results;
  }

  /** Empaqueta los PNG en un ZIP (sin recomprimir: los PNG ya van comprimidos). */
  async function zipResults(results, base) {
    const files = {};
    for (const r of results) {
      files[`${base}-${String(r.number).padStart(2, '0')}.png`] = [new Uint8Array(await r.png.arrayBuffer()), { level: 0 }];
    }
    return new Blob([fflate.zipSync(files)], { type: 'application/zip' });
  }

  FZ.batch = { openSource, plan, describePlan, build, zipResults, renderGluePage };
})();
