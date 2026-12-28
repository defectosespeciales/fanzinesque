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

  const LINES_16 = [
    [0, 0, 40, 0], [0, 0, 0, 40],
    [837, 0, 917, 0], [877, 0, 877, 40],
    [1714, 0, 1794, 0], [1754, 0, 1754, 40],
    [2591, 0, 2671, 0], [2631, 0, 2631, 40],
    [3468, 0, 3507, 0], [3507, 0, 3507, 40],
    [0, 620, 40, 620], [0, 580, 0, 660],
    [837, 620, 917, 620], [877, 580, 877, 660],
    [1714, 620, 1794, 620], [1754, 580, 1754, 660],
    [2591, 620, 2671, 620], [2631, 580, 2631, 660],
    [3468, 620, 3507, 620], [3507, 580, 3507, 660],
    [0, 1240, 40, 1240], [0, 1200, 0, 1280],
    [837, 1240, 917, 1240], [877, 1200, 877, 1280],
    [1714, 1240, 1794, 1240], [1754, 1200, 1754, 1280],
    [2591, 1240, 2671, 1240], [2631, 1200, 2631, 1280],
    [3468, 1240, 3507, 1240], [3507, 1200, 3507, 1280],
    [0, 1860, 40, 1860], [0, 1820, 0, 1900],
    [837, 1860, 917, 1860], [877, 1820, 877, 1900],
    [1714, 1860, 1794, 1860], [1754, 1820, 1754, 1900],
    [2591, 1860, 2671, 1860], [2631, 1820, 2631, 1900],
    [3468, 1860, 3507, 1860], [3507, 1820, 3507, 1900],
    [0, 2479, 40, 2479], [0, 2440, 0, 2479],
    [837, 2479, 917, 2479], [877, 2440, 877, 2479],
    [1714, 2479, 1794, 2479], [1754, 2440, 1754, 2479],
    [2591, 2479, 2671, 2479], [2631, 2440, 2631, 2479],
    [3468, 2479, 3507, 2479], [3507, 2440, 3507, 2479],
    [877, 0, 877, 1860],
    [1754, 620, 1754, 2480],
    [2631, 0, 2631, 1860]
  ];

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
  // A4 vertical con 4 x 4 celdas de 620 x 877 (tête-bêche y dos-à-dos).
  // ---------------------------------------------------------------------------
  const A8_W = 620;
  const A8_H = 877;
  const PORT_W = SHEET_H;  // 2480
  const PORT_H = SHEET_W;  // 3508

  /** Fila de páginas derechas. */
  const row = (r, pages) => pages.map((p, c) => [c * A8_W, r * A8_H, p, 0]);

  /** Franja 4 x 2 de un fanzine clásico de 8 páginas; pages: qué va en cada posición. */
  const band8 = (r, pages) => [
    ...[1, 8, 7, 6].map((p, c) => [c * A8_W, r * A8_H, pages[p - 1], 180]),
    ...row(r + 1, [2, 3, 4, 5].map((p) => pages[p - 1]))
  ];

  const portMarks = [0, 2].flatMap((r) => foldMarks(r * A8_H, 4, A8_W, A8_H, PORT_W));
  const thinCut = (x1, y1, x2, y2) => ({ line: [x1, y1, x2, y2], width: 3, halo: 7, label: null });

  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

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
      // Las celdas son de 877 x 620 (apaisadas); cada página vertical de 620 x 877
      // se gira 90 o 270 grados para encajar.
      pageW: 620, pageH: 877,
      sheets: [{
        label: '',
        cellW: 877, cellH: 620,
        cells: [
          [0, 0, 2, 90], [877, 0, 9, 270], [1754, 0, 10, 90], [2631, 0, 1, 270],
          [0, 620, 3, 90], [877, 620, 8, 270], [1754, 620, 11, 90], [2631, 620, 16, 270],
          [0, 1240, 4, 90], [877, 1240, 7, 270], [1754, 1240, 12, 90], [2631, 1240, 15, 270],
          [0, 1860, 5, 90], [877, 1860, 6, 270], [1754, 1860, 13, 90], [2631, 1860, 14, 270]
        ],
        lines: LINES_16
      }]
    },

    '14p': {
      id: '14p',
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
        { id: 'a3', dpi: MINI_SHEET_W / (420 / 25.4) },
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
      get labels() {
        return { 1: FZ.t('page.cover1'), 7: FZ.t('page.end1'), 8: FZ.t('page.cover2'), 14: FZ.t('page.end2') };
      },
      pageW: A8_W, pageH: A8_H,
      get gluePages() { return { G: FZ.t('print.gTb') }; },
      sheets: [{
        label: '',
        w: PORT_W, h: PORT_H,
        cellW: A8_W, cellH: A8_H,
        cells: [...band8(0, [...range(1, 7), 'G']), ...band8(2, [...range(8, 14), 'G'])],
        lines: [...lines8Band(0, A8_W, A8_H, PORT_W), ...lines8Band(2 * A8_H, A8_W, A8_H, PORT_W)],
        // El rótulo cae sobre la cara de pegado, para no tocar ninguna imagen.
        cutLines: [{ line: [0, 2 * A8_H, PORT_W, 2 * A8_H], label: [A8_W + 40, 2 * A8_H + 12] }]
      }]
    },

    // Dos-à-dos: cubierta de tres paneles en Z (fila 1) y dos cuadernillos de tres pliegos
    // (filas 2 a 4: columna izquierda, fanzine 1; columna derecha, fanzine 2).
    // Cada fanzine: portada, interior de portada, 12 páginas y su cara del panel central.
    // La cara A lleva los interiores de los pliegos, así que basta con apilar la columna
    // con la fila de abajo encima. La cara B va en espejo (volteo por el borde largo).
    'dos-a-dos': {
      id: 'dos-a-dos',
      get name() { return FZ.t('fmt.dd.name'); },
      get description() { return FZ.t('fmt.dd.desc'); },
      get note() { return FZ.t('fmt.dd.note'); },
      get tip() { return FZ.t('fmt.dd.tip'); },
      icon: 'assets/fdos-a-dos.png',
      instructions: 'assets/instr-dos-a-dos.svg',
      pages: 30,
      get labels() {
        return {
          1: FZ.t('page.cover1'), 2: FZ.t('page.inside'), 15: FZ.t('page.centre1'),
          16: FZ.t('page.cover2'), 17: FZ.t('page.inside'), 30: FZ.t('page.centre2')
        };
      },
      pageW: A8_W, pageH: A8_H,
      get gluePages() { return { X: FZ.t('print.spare') }; },
      sheets: [
        {
          id: 'a',
          get label() { return FZ.t('sideA'); },
          w: PORT_W, h: PORT_H,
          cellW: A8_W, cellH: A8_H,
          cells: [
            ...row(0, [2, 15, 16, 'X']),
            ...row(1, [4, 13, 19, 28]),
            ...row(2, [6, 11, 21, 26]),
            ...row(3, [8, 9, 23, 24])
          ],
          lines: portMarks,
          cutLines: [
            ...[1, 2, 3].map((r) => thinCut(0, r * A8_H, PORT_W, r * A8_H)),
            thinCut(2 * A8_W, A8_H, 2 * A8_W, PORT_H),
            { ...thinCut(3 * A8_W, 0, 3 * A8_W, A8_H), label: [3 * A8_W + 12, 60] }
          ]
        },
        {
          id: 'b',
          get label() { return FZ.t('sideB'); },
          w: PORT_W, h: PORT_H,
          cellW: A8_W, cellH: A8_H,
          cells: [
            ...row(0, ['X', 17, 30, 1]),
            ...row(1, [29, 18, 14, 3]),
            ...row(2, [27, 20, 12, 5]),
            ...row(3, [25, 22, 10, 7])
          ],
          lines: portMarks
        }
      ]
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
