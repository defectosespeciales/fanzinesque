/* SPDX-License-Identifier: GPL-3.0-or-later
 * Fanzinesque — © 2026 DFX (defectosespeciales.com)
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
 * Para añadir un formato nuevo basta con añadir una entrada a FZ.TEMPLATES.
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
  function lines8Band(oy, cellW, cellH) {
    const W = SHEET_W - 1;
    const top = oy;
    const mid = oy + cellH;
    const bot = oy + 2 * cellH - 1;
    const xs = [0, cellW, cellW * 2, cellW * 3, W];
    const out = [[cellW, mid, cellW * 3, mid]]; // ranura central (corte)
    for (const x of xs) {
      const x1 = Math.max(0, x - 32);
      const x2 = Math.min(W, x + 32);
      out.push([x1, top, x2, top], [x, top, x, top + 31]);
      out.push([x1, bot, x2, bot], [x, bot - 31, x, bot]);
      out.push([x1, mid, x2, mid], [x, mid - 32, x, mid + 31]);
    }
    return out;
  }

  FZ.SHEET_W = SHEET_W;
  FZ.SHEET_H = SHEET_H;

  FZ.TEMPLATES = {
    '8p': {
      id: '8p',
      name: '8 páginas',
      description: 'Fanzine de 8 páginas en un solo A4',
      icon: 'assets/f8p.png',
      instructions: 'assets/zine-instructions-8-page.jpg',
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
      name: '16 páginas',
      description: 'Fanzine de 16 páginas en un solo A4',
      icon: 'assets/f16p.png',
      instructions: 'assets/zine-instructions-16-page.jpg',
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
      name: '14 páginas apaisadas',
      description: 'Dos minifanzines apaisados de 7 páginas que se pegan entre sí',
      icon: 'assets/f14p.png',
      instructions: 'assets/zine-instructions-8-page.jpg',
      tip: 'Imprime en A4 apaisado, al 100&nbsp;% y a 300&nbsp;ppp (sin «ajustar a la página»). ' +
        'Corta primero por la <b>línea central gruesa</b>: salen dos tiras. Dobla y corta cada tira como un fanzine de 8 páginas ' +
        'y pega la página rayada del primero con la página rayada del segundo.',
      pages: 14,
      labels: { 1: 'portada', 7: 'fin del 1º', 8: 'inicio del 2º', 14: 'contraportada' },
      // Páginas apaisadas: cada celda es una página de 877 x 620 sin girar 90°.
      pageW: 877, pageH: 620,
      gluePages: {
        G1: ['PEGAR AQUÍ', 'con la portada rayada', 'del 2º minifanzine'],
        G2: ['PEGAR AQUÍ', 'con la contraportada rayada', 'del 1º minifanzine']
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

    '8x2p': {
      id: '8x2p',
      name: '8 páginas a doble cara',
      description: 'Fanzine de 16 páginas: 8 por cada cara de un A4',
      icon: 'assets/f8x2p.png',
      instructions: 'assets/zine-instructions-8-page.jpg',
      pages: 16,
      pageW: 877, pageH: 1240,
      sheets: [
        {
          label: 'Cara A',
          cellW: 877, cellH: 1240,
          cells: [
            [0, 0, 1, 180], [877, 0, 16, 180], [1754, 0, 13, 180], [2631, 0, 12, 180],
            [0, 1240, 4, 0], [877, 1240, 5, 0], [1754, 1240, 8, 0], [2631, 1240, 9, 0]
          ],
          lines: LINES_8
        },
        {
          label: 'Cara B',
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
