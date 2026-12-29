/* Fanzinesque
 * © DFX 2026
 */
/*
 * PDF para compartir: el fanzine página a página, en orden de lectura y del derecho,
 * sin marcas de corte ni caras de pegado. No es para imprimir (para eso está el PNG).
 * Se escribe a mano, sin librerías: cada página del PDF es una imagen JPEG.
 */
window.FZ = window.FZ || {};

(function () {
  const LONG_PX = 1240;                  // lado largo de cada página, en píxeles
  const LONG_PT = (210 / 25.4) * 72;     // y en el PDF: 21 cm (el de un A5)
  const JPEG_QUALITY = 0.88;

  /** Tamaño en píxeles de una página con la proporción w x h. */
  function pageSize(w, h) {
    const k = LONG_PX / Math.max(w, h);
    return { w: Math.round(w * k), h: Math.round(h * k) };
  }

  /**
   * JPEG del canvas. Con toDataURL y no con toBlob: Chrome deja toBlob para cuando la página
   * está ociosa y puede tardar un segundo por página.
   */
  function toJpeg(canvas) {
    const [head, data] = canvas.toDataURL('image/jpeg', JPEG_QUALITY).split(',');
    if (!head.startsWith('data:image/jpeg')) throw new Error('No se pudo generar la imagen');
    const bin = atob(data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes]);
  }

  /**
   * count: número de páginas. getPage(i) devuelve (o promete) el canvas de la página i (desde 0);
   * se vacía en cuanto se ha comprimido, para no acumular memoria.
   * spreads: pide al visor que lo abra como un libro (portada sola y luego dobles páginas).
   */
  async function build(count, getPage, { spreads = true } = {}) {
    const parts = [];
    const offsets = []; // offsets[n] = posición del objeto n
    let pos = 0;
    const put = (part) => {
      parts.push(part);
      pos += typeof part === 'string' ? part.length : part.size; // los textos son solo ASCII
    };
    const obj = (n, body) => {
      offsets[n] = pos;
      put(`${n} 0 obj\n${body}\nendobj\n`);
    };
    const stream = (n, dict, data) => {
      offsets[n] = pos;
      put(`${n} 0 obj\n<< ${dict} /Length ${typeof data === 'string' ? data.length : data.size} >>\nstream\n`);
      put(data);
      put('\nendstream\nendobj\n');
    };
    // Objetos: 1 catálogo, 2 árbol de páginas y tres por página (página, contenido, imagen).
    const id = (i) => 3 + i * 3;

    put('%PDF-1.4\n');
    obj(1, `<< /Type /Catalog /Pages 2 0 R /PageLayout /${spreads ? 'TwoPageRight' : 'SinglePage'} >>`);
    obj(2, `<< /Type /Pages /Count ${count} /Kids [${Array.from({ length: count }, (_, i) => `${id(i)} 0 R`).join(' ')}] >>`);

    for (let i = 0; i < count; i++) {
      await new Promise((r) => setTimeout(r, 0)); // que la interfaz respire
      const canvas = await getPage(i);
      const { width, height } = canvas;
      const jpeg = toJpeg(canvas);
      canvas.width = canvas.height = 0;

      const k = LONG_PT / Math.max(width, height);
      const w = (width * k).toFixed(2);
      const h = (height * k).toFixed(2);
      const n = id(i);
      obj(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Contents ${n + 1} 0 R /Resources << /XObject << /Im ${n + 2} 0 R >> >> >>`);
      stream(n + 1, '', `q ${w} 0 0 ${h} 0 0 cm /Im Do Q`);
      stream(n + 2, `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, jpeg);
    }

    const total = offsets.length;
    const xref = pos;
    put(`xref\n0 ${total}\n0000000000 65535 f \n`);
    for (let n = 1; n < total; n++) put(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
    put(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  /** PDF de un formato manual, con las imágenes y los ajustes de "slots". */
  function fromSlots(t, slots) {
    const { w, h } = pageSize(t.pageW, t.pageH);
    return build(t.pages, (i) => FZ.render.renderPage(slots[i].image, slots[i].mode, w, h), { spreads: !t.twoCovers });
  }

  /** PDF con todas las imágenes de un ZIP, recortadas igual que en los fanzines. */
  function fromSource(source, pageW, pageH) {
    const { w, h } = pageSize(pageW, pageH);
    return build(source.count, async (i) => {
      const src = await source.getPage(i, w, h);
      const page = FZ.render.renderPage(src, 'recorte', w, h);
      src.width = src.height = 0;
      return page;
    });
  }

  FZ.pdf = { build, fromSlots, fromSource };
})();
