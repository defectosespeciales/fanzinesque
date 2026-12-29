/* Fanzinesque
 * © DFX 2026
 */
/*
 * Plantillas de imposición de Fanzinesque.
 * Coordenadas copiadas de los pic.php originales (A4 apaisado, 3508 x 2480 px a 300 ppp).
 *
 * Cada hoja (sheet) tiene:
 *   cells:  [x, y, página, ángulo]  -> la página (1..N) se coloca girada "ángulo" grados
 *           dentro de la celda de cellW x cellH que empieza en (x, y).
 *   lines:  [x1, y1, x2, y2]        -> marcas de corte y doblado (discontinuas).
 *
 * Una hoja puede llevar su propio tamaño (w x h); si no, es SHEET_W x SHEET_H.
 *   cutLines: cortes principales, más visibles: [x1, y1, x2, y2] con el rótulo
 *             "CORTAR", o { line, width, halo, label: [x, y] | null }.
 *
 * papers: tamaños de papel que se pueden descargar: { id, dpi, cellW, cellH }.
 *         Sin cellW/cellH se descarga la misma imagen de la previsualización; con ellos,
 *         la hoja se vuelve a componer con las celdas a ese tamaño (FZ.scaleTemplate).
 *
 * variants / parent: una plantilla con "variants" (lista de ids) ofrece varias opciones dentro de
 *         su apartado; las que llevan "parent" no tienen botón propio en el selector de formatos.
 *
 * twoCovers: son dos fanzines con portada propia; el PDF para compartir se abre página a página,
 *         porque en dobles páginas la segunda portada quedaría junto a otra página.
 *
 * Para añadir un formato nuevo basta con añadir una entrada a FZ.TEMPLATES.
 * Los textos visibles son getters que leen el idioma actual (js/i18n.js).
 */
window.FZ = window.FZ || {};

(function () {
  const SHEET_W = 3508;
  const SHEET_H = 2480;

  // Líneas guía del formato de 8 páginas (también se usan en cada cara del 8x2).
  const LINES_8 = [
    [877, 1239, 2630, 1239],
    [1721, 1239, 1785, 1239], [1753, 1207, 1753, 1270],
    [845, 1239, 909, 1239], [877, 1207, 877, 1270],
    [2598, 1239, 2662, 1239], [2630, 1207, 2630, 1270],
    [0, 1207, 0, 1270], [0, 1239, 32, 1239],
    [3507, 1207, 3507, 1270], [3507, 1239, 3475, 1239],
    [0, 0, 32, 0], [0, 0, 0, 31],
    [0, 2447, 0, 2479], [0, 2479, 32, 2479],
    [844, 0, 908, 0], [876, 0, 876, 31],
    [844, 2479, 908, 2479], [876, 2447, 876, 2479],
    [3475, 0, 3507, 0], [3507, 0, 3507, 31],
    [3507, 2447, 3507, 2479], [3507, 2479, 3475, 2479],
    [2598, 0, 2662, 0], [2630, 0, 2630, 31],
    [2598, 2479, 2662, 2479], [2630, 2479, 2630, 2447],
    [1721, 0, 1785, 0], [1753, 0, 1753, 31],
    [1721, 2479, 1785, 2479], [1753, 2479, 1753, 2447]
  ];

  /**
   * Hoja de 16 páginas (4 x 4 celdas), según la maqueta en papel:
   *   15 14 13 12  (cabeza abajo)
   *    8  9 10 11
   *    7  6  5  4  (cabeza abajo)
   *   16  1  2  3
   * Tres cortes horizontales en serpiente dejan una tira seguida 16-1-2-…-15.
   * La 16 da la vuelta al lomo y se pega por el dorso con la 15.
   */
  function sheet16(cellW, cellH) {
    const w = cellW * 4;
    const h = cellH * 4;
    const rows = [[15, 14, 13, 12], [8, 9, 10, 11], [7, 6, 5, 4], [16, 1, 2, 3]];
    const lines = [];
    // Cruces de 40 px en todos los vértices.
    for (let r = 0; r <= 4; r++) {
      for (let c = 0; c <= 4; c++) {
        const x = Math.min(w - 1, c * cellW);
        const y = Math.min(h - 1, r * cellH);
        lines.push([Math.max(0, x - 40), y, Math.min(w - 1, x + 40), y]);
        lines.push([x, Math.max(0, y - 40), x, Math.min(h - 1, y + 40)]);
      }
    }
    // Cortes: columnas 1-3, 2-4 y 1-3.
    lines.push([0, cellH, cellW * 3, cellH]);
    lines.push([cellW, cellH * 2, w, cellH * 2]);
    lines.push([0, cellH * 3, cellW * 3, cellH * 3]);
    return {
      label: '',
      w, h, cellW, cellH,
      cells: rows.flatMap((row, r) => row.map((p, c) => [c * cellW, r * cellH, p, r % 2 ? 0 : 180])),
      lines
    };
  }

  /**
   * Marcas de un fanzine clásico de 8 páginas (4 x 2 celdas) que ocupa una franja
   * de alto 2*cellH empezando en oy. Mismo estilo que LINES_8, a otra escala.
   */
  function lines8Band(oy, cellW, cellH, sheetW = SHEET_W) {
    // La primera línea es la ranura central (corte).
    return [[cellW, oy + cellH, cellW * 3, oy + cellH], ...foldMarks(oy, 4, cellW, cellH, sheetW)];
  }

  /** Marcas de doblado de una franja de "cols" x 2 celdas que empieza en oy. */
  function foldMarks(oy, cols, cellW, cellH, sheetW) {
    const W = sheetW - 1;
    const top = oy;
    const mid = oy + cellH;
    const bot = oy + 2 * cellH - 1;
    const out = [];
    for (let c = 0; c <= cols; c++) {
      const x = Math.min(W, c * cellW);
      const x1 = Math.max(0, x - 32);
      const x2 = Math.min(W, x + 32);
      out.push([x1, top, x2, top], [x, top, x, top + 31]);
      out.push([x1, bot, x2, bot], [x, bot - 31, x, bot]);
      out.push([x1, mid, x2, mid], [x, mid - 32, x, mid + 31]);
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Formato mini: dos tiras de 8 x 2 celdas, impresas por una sola cara.
  // Hoja A3 a 294 ppp (o A4 a 416 ppp: son los mismos píxeles). No llega a 300 ppp
  // en A3 porque Safari en iPhone no admite lienzos de más de 16.777.216 píxeles.
  // ---------------------------------------------------------------------------
  const MINI_W = 608;
  const MINI_H = 860;
  const MINI_SHEET_W = MINI_W * 8;  // 4864
  const MINI_SHEET_H = MINI_H * 4;  // 3440

  // Orden de las 14 posiciones de una tira, según la maqueta en papel:
  //   arriba (cabeza abajo)  11 10  9  8  7  6  5  4
  //   abajo                  12 13 14  X  X  1  2  3
  // X = cara rayada, sin página: queda escondida dentro de la hoja 7/8.
  const MINI_TOP = [11, 10, 9, 8, 7, 6, 5, 4];
  const MINI_BOTTOM = [12, 13, 14, 'X', 'X', 1, 2, 3];

  /** pages: lo que va en cada una de las 14 posiciones de la tira. */
  function miniStrip(oy, pages) {
    const at = (p) => (p === 'X' ? 'X' : pages[p - 1]);
    return [
      ...MINI_TOP.map((p, c) => [c * MINI_W, oy, at(p), 180]),
      ...MINI_BOTTOM.map((p, c) => [c * MINI_W, oy + MINI_H, at(p), 0])
    ];
  }

  function miniSheet(strip1, strip2) {
    const half = MINI_H * 2;
    // Dos cortes por tira en el pliegue central: columnas 2-3 y 6-7.
    const slits = [MINI_H, half + MINI_H].flatMap((y) => [
      { line: [MINI_W, y, MINI_W * 3, y], width: 5, halo: 9, label: null },
      { line: [MINI_W * 5, y, MINI_W * 7, y], width: 5, halo: 9, label: null }
    ]);
    return {
      label: '',
      w: MINI_SHEET_W, h: MINI_SHEET_H,
      cellW: MINI_W, cellH: MINI_H,
      cells: [...miniStrip(0, strip1), ...miniStrip(half, strip2)],
      lines: [
        ...foldMarks(0, 8, MINI_W, MINI_H, MINI_SHEET_W),
        ...foldMarks(half, 8, MINI_W, MINI_H, MINI_SHEET_W)
      ],
      cutLines: [
        ...slits,
        // El rótulo va sobre las caras rayadas, para no tocar ninguna imagen.
        { line: [0, half, MINI_SHEET_W, half], width: 7, halo: 11, label: [MINI_W * 3 + 40, half - 64] }
      ]
    };
  }

  // ---------------------------------------------------------------------------
  // A4 vertical con 4 x 4 celdas de 620 x 877 (tête-bêche de 5 x 7 cm).
  // ---------------------------------------------------------------------------
  const A8_W = 620;
  const A8_H = 877;
  const PORT_W = SHEET_H;  // 2480
  const PORT_H = SHEET_W;  // 3508

  /** Franja 4 x 2 de un fanzine clásico de 8 páginas; pages: qué va en cada posición. */
  const band8 = (oy, w, h, pages) => [
    ...[1, 8, 7, 6].map((p, c) => [c * w, oy, pages[p - 1], 180]),
    ...[2, 3, 4, 5].map((p, c) => [c * w, oy + h, pages[p - 1], 0])
  ];

  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  // Dos fanzines de 7 páginas unidos por la contraportada (G = cara de pegado).
  const PAIR = [[...range(1, 7), 'G'], [...range(8, 14), 'G']];
  const pairLabels = () => ({
    1: FZ.t('page.cover1'), 7: FZ.t('page.end1'), 8: FZ.t('page.cover2'), 14: FZ.t('page.end2')
  });
  /** Un A4 apaisado por fanzine, con la imposición del formato de 8 páginas. */
  const pairSheets = () => PAIR.map((pages, i) => ({
    id: String(i + 1),
    get label() { return FZ.t('sheetN', { n: i + 1 }); },
    cellW: 877, cellH: 1240,
    cells: band8(0, 877, 1240, pages),
    lines: LINES_8
  }));

  // A4 y A3 para los formatos de 4 x 4 celdas. El A3 se compone a 294 ppp, no a 300,
  // por el mismo límite de píxeles de Safari en iPhone que el formato mini.
  const A3_DPI = 4864 / (420 / 25.4);
  const papersA4A3 = (a3CellW, a3CellH) => [
    { id: 'a4', dpi: 300 },
    { id: 'a3', dpi: A3_DPI, cellW: a3CellW, cellH: a3CellH }
  ];
  const PAPERS_PORTRAIT = papersA4A3(860, 1216);   // hoja de 3440 x 4864
  const PAPERS_LANDSCAPE = papersA4A3(1216, 860);  // hoja de 4864 x 3440

  /** Copia de una plantilla de una celda por página con las celdas a otro tamaño. */
  FZ.scaleTemplate = (t, cellW, cellH) => {
    const scaleSheet = (s) => {
      const kx = cellW / s.cellW;
      const ky = cellH / s.cellH;
      const line = ([x1, y1, x2, y2]) => [x1 * kx, y1 * ky, x2 * kx, y2 * ky].map(Math.round);
      return {
        id: s.id,
        label: s.label,
        w: Math.round((s.w || SHEET_W) * kx),
        h: Math.round((s.h || SHEET_H) * ky),
        cellW, cellH,
        cells: s.cells.map(([x, y, page, angle]) => [Math.round(x * kx), Math.round(y * ky), page, angle]),
        lines: s.lines.map(line),
        cutLines: s.cutLines && s.cutLines.map((c) => (Array.isArray(c) ? line(c) : {
          ...c,
          line: line(c.line),
          label: c.label && [Math.round(c.label[0] * kx), Math.round(c.label[1] * ky)]
        }))
      };
    };
    return { pages: t.pages, gluePages: t.gluePages, pageW: cellW, pageH: cellH, sheets: t.sheets.map(scaleSheet) };
  };

  FZ.SHEET_W = SHEET_W;
  FZ.SHEET_H = SHEET_H;

  FZ.TEMPLATES = {
    '8p': {
      id: '8p',
      get name() { return FZ.t('fmt.8p.name'); },
      get description() { return FZ.t('fmt.8p.desc'); },
      icon: 'assets/f8p.png',
      instructions: 'assets/instr-8p.svg',
      pages: 8,
      // Tamaño de cada página en su orientación de lectura (vertical).
      pageW: 877, pageH: 1240,
      sheets: [{
        label: '',
        cellW: 877, cellH: 1240,
        cells: [
          [0, 0, 1, 180], [877, 0, 8, 180], [1754, 0, 7, 180], [2631, 0, 6, 180],
          [0, 1240, 2, 0], [877, 1240, 3, 0], [1754, 1240, 4, 0], [2631, 1240, 5, 0]
        ],
        lines: LINES_8
      }]
    },

    '16p': {
      id: '16p',
      get name() { return FZ.t('fmt.16p.name'); },
      get description() { return FZ.t('fmt.16p.desc'); },
      icon: 'assets/f16p.png',
      instructions: 'assets/instr-16p.svg',
      pages: 16,
      get tip() { return FZ.t('fmt.16p.tip'); },
      papers: PAPERS_PORTRAIT,
      pageW: 620, pageH: 877,
      sheets: [sheet16(620, 877)]  // A4 vertical
    },

    '16p-apaisado': {
      id: '16p-apaisado',
      get name() { return FZ.t('fmt.16pl.name'); },
      get description() { return FZ.t('fmt.16pl.desc'); },
      icon: 'assets/f16p-apaisado.png',
      instructions: 'assets/instr-16p-apaisado.svg',
      pages: 16,
      get tip() { return FZ.t('fmt.16pl.tip'); },
      papers: PAPERS_LANDSCAPE,
      pageW: 877, pageH: 620,
      sheets: [sheet16(877, 620)]  // A4 apaisado
    },

    '14p': {
      id: '14p',
      variants: ['14p', '2x8p-apaisado'],
      get variantLabel() { return FZ.t('variant.14p'); },
      get name() { return FZ.t('fmt.14p.name'); },
      get description() { return FZ.t('fmt.14p.desc'); },
      icon: 'assets/f14p.png',
      instructions: 'assets/instr-14p.svg',
      get tip() { return FZ.t('fmt.14p.tip'); },
      pages: 14,
      get labels() {
        return { 1: FZ.t('page.cover'), 7: FZ.t('page.end1'), 8: FZ.t('page.start2'), 14: FZ.t('page.back') };
      },
      // Páginas apaisadas: cada celda es una página de 877 x 620 sin girar 90°.
      papers: PAPERS_LANDSCAPE,
      pageW: 877, pageH: 620,
      // Textos impresos en las páginas rayadas de pegado (en el idioma elegido).
      get gluePages() {
        return { G1: FZ.t('print.g14.1'), G2: FZ.t('print.g14.2') };
      },
      sheets: [{
        label: '',
        cellW: 877, cellH: 620,
        cells: [
          // Mitad superior: minifanzine 1 (páginas 1-7 + pegado)
          [0, 0, 1, 180], [877, 0, 'G1', 180], [1754, 0, 7, 180], [2631, 0, 6, 180],
          [0, 620, 2, 0], [877, 620, 3, 0], [1754, 620, 4, 0], [2631, 620, 5, 0],
          // Mitad inferior: minifanzine 2 (pegado + páginas 8-14)
          [0, 1240, 'G2', 180], [877, 1240, 14, 180], [1754, 1240, 13, 180], [2631, 1240, 12, 180],
          [0, 1860, 8, 0], [877, 1860, 9, 0], [1754, 1860, 10, 0], [2631, 1860, 11, 0]
        ],
        lines: [...lines8Band(0, 877, 620), ...lines8Band(1240, 877, 620)],
        cutLines: [[0, 1240, SHEET_W, 1240]]
      }]
    },

    // Opción del apartado de 14 páginas apaisadas: las mismas 8 páginas repetidas en las dos
    // mitades de la hoja. Salen dos fanzines iguales e independientes, sin caras de pegado.
    '2x8p-apaisado': {
      id: '2x8p-apaisado',
      parent: '14p',
      get variantLabel() { return FZ.t('variant.2x8p'); },
      get name() { return FZ.t('fmt.2x8pl.name'); },
      get description() { return FZ.t('fmt.2x8pl.desc'); },
      get note() { return FZ.t('fmt.2x8pl.note'); },
      get tip() { return FZ.t('fmt.2x8pl.tip'); },
      icon: 'assets/f14p.png',
      instructions: 'assets/instr-2x8p-apaisado.svg',
      pages: 8,
      papers: PAPERS_LANDSCAPE,
      pageW: 877, pageH: 620,
      sheets: [{
        label: '',
        cellW: 877, cellH: 620,
        cells: [0, 1240].flatMap((oy) => band8(oy, 877, 620, range(1, 8))),
        lines: [...lines8Band(0, 877, 620), ...lines8Band(1240, 877, 620)],
        // Sin rótulo: aquí no hay caras de pegado y taparía una imagen.
        cutLines: [{ line: [0, 1240, SHEET_W, 1240], width: 5, halo: 9, label: null }]
      }]
    },

    // Mini: dos minifanzines que se pegan entre sí. Las posiciones 14 y 15 pasan a ser caras de pegado (G1 y G2)
    // y el contenido se numera de corrido, así que quedan 26 páginas.
    '26p': {
      id: '26p',
      get name() { return FZ.t('fmt.26p.name'); },
      get description() { return FZ.t('fmt.26p.desc'); },
      get note() { return FZ.t('fmt.26p.note'); },
      get tip() { return FZ.t('fmt.26p.tip'); },
      icon: 'assets/f26p.png',
      instructions: 'assets/instr-26p.svg',
      // El mismo PNG sirve para los dos tamaños: solo cambia la resolución declarada.
      papers: [
        { id: 'a3', recommended: true, dpi: MINI_SHEET_W / (420 / 25.4) },
        { id: 'a4', dpi: MINI_SHEET_W / (297 / 25.4) }
      ],
      pageW: MINI_W, pageH: MINI_H,
      pages: 26,
      get labels() { return { 13: FZ.t('page.end1'), 14: FZ.t('page.start2') }; },
      get gluePages() {
        return { X: [], G1: FZ.t('print.gMini.1'), G2: FZ.t('print.gMini.2') };
      },
      sheets: [miniSheet([...range(1, 13), 'G1'], ['G2', ...range(14, 26)])]
    },

    // Tête-bêche: dos fanzines clásicos de 8 posiciones. La última de cada uno es la cara
    // de pegado, y el segundo se pega cabeza abajo: así los dos lomos coinciden.
    'tete-beche': {
      id: 'tete-beche',
      get name() { return FZ.t('fmt.tb.name'); },
      get description() { return FZ.t('fmt.tb.desc'); },
      get note() { return FZ.t('fmt.tb.note'); },
      get tip() { return FZ.t('fmt.tb.tip'); },
      icon: 'assets/ftete-beche.png',
      instructions: 'assets/instr-tete-beche.svg',
      pages: 14,
      get labels() { return pairLabels(); },
      twoCovers: true,
      papers: PAPERS_PORTRAIT,
      pageW: A8_W, pageH: A8_H,
      get gluePages() { return { G: FZ.t('print.gTb') }; },
      sheets: [{
        label: '',
        w: PORT_W, h: PORT_H,
        cellW: A8_W, cellH: A8_H,
        cells: PAIR.flatMap((pages, i) => band8(i * 2 * A8_H, A8_W, A8_H, pages)),
        lines: [...lines8Band(0, A8_W, A8_H, PORT_W), ...lines8Band(2 * A8_H, A8_W, A8_H, PORT_W)],
        // El rótulo cae sobre la cara de pegado, para no tocar ninguna imagen.
        cutLines: [{ line: [0, 2 * A8_H, PORT_W, 2 * A8_H], label: [A8_W + 40, 2 * A8_H + 12] }]
      }]
    },

    // Los mismos dos fanzines a 7 x 10 cm: cada uno ocupa un A4, como el de 8 páginas.
    // Pegados con uno cabeza abajo, los lomos coinciden (tête-bêche); pegados los dos
    // derechos, los lomos quedan en lados opuestos (dos-à-dos).
    'tete-beche-7x10': {
      id: 'tete-beche-7x10',
      get name() { return FZ.t('fmt.tb2.name'); },
      get description() { return FZ.t('fmt.tb2.desc'); },
      get note() { return FZ.t('fmt.tb2.note'); },
      get tip() { return FZ.t('fmt.tb2.tip'); },
      icon: 'assets/ftete-beche-7x10.png',
      instructions: 'assets/instr-tete-beche-7x10.svg',
      pages: 14,
      get labels() { return pairLabels(); },
      twoCovers: true,
      pageW: 877, pageH: 1240,
      get gluePages() { return { G: FZ.t('print.gTb') }; },
      sheets: pairSheets()
    },

    'dos-a-dos': {
      id: 'dos-a-dos',
      get name() { return FZ.t('fmt.dd.name'); },
      get description() { return FZ.t('fmt.dd.desc'); },
      get note() { return FZ.t('fmt.dd.note'); },
      get tip() { return FZ.t('fmt.dd.tip'); },
      icon: 'assets/fdos-a-dos.png',
      instructions: 'assets/instr-dos-a-dos.svg',
      pages: 14,
      get labels() { return pairLabels(); },
      twoCovers: true,
      pageW: 877, pageH: 1240,
      get gluePages() { return { G: FZ.t('print.gDd') }; },
      sheets: pairSheets()
    },

    '8x2p': {
      id: '8x2p',
      get name() { return FZ.t('fmt.8x2p.name'); },
      get description() { return FZ.t('fmt.8x2p.desc'); },
      icon: 'assets/f8x2p.png',
      instructions: 'assets/instr-8x2p.svg',
      pages: 16,
      pageW: 877, pageH: 1240,
      sheets: [
        {
          id: 'a',
          get label() { return FZ.t('sideA'); },
          cellW: 877, cellH: 1240,
          cells: [
            [0, 0, 1, 180], [877, 0, 16, 180], [1754, 0, 13, 180], [2631, 0, 12, 180],
            [0, 1240, 4, 0], [877, 1240, 5, 0], [1754, 1240, 8, 0], [2631, 1240, 9, 0]
          ],
          lines: LINES_8
        },
        {
          id: 'b',
          get label() { return FZ.t('sideB'); },
          cellW: 877, cellH: 1240,
          cells: [
            [0, 0, 11, 180], [877, 0, 14, 180], [1754, 0, 15, 180], [2631, 0, 2, 180],
            [0, 1240, 10, 0], [877, 1240, 7, 0], [1754, 1240, 6, 0], [2631, 1240, 3, 0]
          ],
          lines: LINES_8
        }
      ]
    }
  };
})();
