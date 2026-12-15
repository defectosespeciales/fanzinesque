/* SPDX-License-Identifier: GPL-3.0-or-later
 * Fanzinesque — © 2026 DFX (defectosespeciales.com)
 */
/*
 * Exportación: PNG a 300 ppp (sin librerías externas).
 */
window.FZ = window.FZ || {};

(function () {
  // ---------------------------------------------------------------------------
  // CRC32 (necesario para escribir bloques PNG)
  // ---------------------------------------------------------------------------
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo generar la imagen'))), type, quality);
    });
  }

  /**
   * canvas.toBlob() no guarda la resolución. Insertamos un bloque pHYs justo
   * después de IHDR para que el PNG diga 300 ppp (igual que Imagick).
   */
  function setPngDpi(buffer, dpi) {
    const src = new Uint8Array(buffer);
    const ppm = Math.round(dpi / 0.0254); // píxeles por metro
    const chunk = new Uint8Array(21);
    const dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9);
    chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
    dv.setUint32(8, ppm);
    dv.setUint32(12, ppm);
    chunk[16] = 1; // unidad: metro
    dv.setUint32(17, crc32(chunk.subarray(4, 17)));

    // Firma (8) + IHDR (4 longitud + 4 tipo + 13 datos + 4 crc) = 33 bytes.
    const ihdrEnd = 33;
    // Quitar un pHYs previo si existiera.
    const parts = [src.subarray(0, ihdrEnd), chunk];
    let pos = ihdrEnd;
    while (pos < src.length) {
      const len = new DataView(src.buffer, src.byteOffset + pos).getUint32(0);
      const type = String.fromCharCode(...src.subarray(pos + 4, pos + 8));
      const end = pos + 12 + len;
      if (type !== 'pHYs') parts.push(src.subarray(pos, end));
      pos = end;
    }
    return new Blob(parts, { type: 'image/png' });
  }

  async function sheetToPng(canvas, dpi = 300) {
    const blob = await canvasToBlob(canvas, 'image/png');
    return setPngDpi(await blob.arrayBuffer(), dpi);
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  FZ.exporter = { canvasToBlob, sheetToPng, download };
})();
