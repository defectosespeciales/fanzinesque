/* Fanzinesque
 * © DFX 2026
 */
/*
 * Textos de la interfaz en inglés y español.
 * Idioma inicial: el guardado por el usuario; si no hay, español si el navegador
 * está en español y si no, inglés.
 */
window.FZ = window.FZ || {};

(function () {
  const STRINGS = {
    en: {
      'meta.title': 'Fanzinesque · Make your zine on a single A4 sheet',
      'claim': 'Make your zine on a single A4 sheet. Your files never leave your computer.',
      'nav.formats': 'Zine format',
      'pages.aria': 'Zine pages',
      'lang.label': 'Language',

      'fmt.8p.name': '8 pages',
      'fmt.8p.desc': '8-page zine on a single A4 sheet',
      'fmt.16p.name': '16 pages',
      'fmt.16p.desc': '16-page zine on a single A4 or A3 sheet',
      'fmt.16p.tip': 'Print on <b>portrait</b> A4 or A3, on one side only, at 100&nbsp;% (no “fit to page”), with the PNG for your paper size. Cut only along the <b>three long dashed lines</b>, without reaching the opposite edge. Fold it like an accordion, wrap page 16 around the spine to the back, and glue its blank side to the blank side of page 15.',
      'fmt.16pl.name': '16 landscape pages',
      'fmt.16pl.desc': 'Landscape 16-page zine on a single A4 or A3 sheet',
      'fmt.16pl.tip': 'Print on <b>landscape</b> A4 or A3, on one side only, at 100&nbsp;% (no “fit to page”), with the PNG for your paper size. Cut only along the <b>three long dashed lines</b>, without reaching the opposite edge. Fold it like an accordion, wrap page 16 around the spine to the back, and glue its blank side to the blank side of page 15.',
      'fmt.14p.name': '14 landscape pages',
      'fmt.14p.desc': 'Two landscape 7-page mini zines glued together',
      'fmt.14p.tip': 'Print on landscape A4 or A3, at 100&nbsp;% (no “fit to page”), with the PNG for your paper size. First cut along the <b>thick centre line</b>: you get two strips. Fold and cut each strip like an 8-page zine, then glue the hatched page of the first one to the hatched page of the second one.',
      'variant.legend': 'What comes out of the sheet',
      'variant.14p': '<b>One 14-page zine</b>: two 7-page mini zines glued together.',
      'variant.2x8p': '<b>Two identical 8-page zines</b>: the same 8 images repeated on both halves, with no glue.',
      'fmt.2x8pl.name': 'Two landscape 8-page zines',
      'fmt.2x8pl.desc': 'Two identical landscape 8-page zines on a single sheet',
      'fmt.2x8pl.note': '<b>Add 8 images and get two identical zines from the same sheet.</b> Each page measures about 7.4 × 5.2&nbsp;cm on A4, or 10.5 × 7.4&nbsp;cm on A3.',
      'fmt.2x8pl.tip': 'Print on landscape A4 or A3, on one side only, at 100&nbsp;% (no “fit to page”), with the PNG for your paper size. First cut along the <b>thick centre line</b>: you get two identical strips. Fold and cut each strip like an 8-page zine. They are two separate zines: nothing needs gluing.',
      'fmt.26p.name': '26 mini pages',
      'fmt.26p.desc': 'Two 13-page mini zines on a single sheet, glued together',
      'fmt.26p.note': '<b>Best printed on A3.</b> The result is really “mini”: each page measures about 5.2 × 7.4&nbsp;cm on A3, and only 3.7 × 5.2&nbsp;cm on A4.',
      'fmt.26p.tip': 'Better on <b>A3</b>: on A4 each page is only 3.7 × 5.2&nbsp;cm. Print in landscape, on one side only, with the PNG for your paper size. First cut along the <b>thick centre line</b>: you get two strips. On each strip, cut only the <b>two dashed lines</b> along the centre fold (the plain hatched sides stay attached and end up hidden inside). Fold both and glue together the two sides marked “GLUE HERE”.',
      'fmt.tb.name': 'Tête-bêche 5 × 7 cm',
      'fmt.tb.desc': 'Two 7-page zines on a single A4 or A3, glued back to back with one upside down: two covers',
      'fmt.tb.note': '<b>Two zines in one, with two covers.</b> Pages 1–7 are the first zine and 8–14 the second. They are glued by their back covers, one upside down: flip the zine head over heels to read the other one. Each page measures about 5.2 × 7.4&nbsp;cm on A4, or 7.4 × 10.5&nbsp;cm on A3.',
      'fmt.tb.tip': 'Print on <b>portrait</b> A4 or A3, on one side only, at 100&nbsp;% (no “fit to page”), with the PNG for your paper size. First cut along the <b>thick centre line</b>: you get two halves. Fold and cut each one like an 8-page zine. Then glue together the two sides marked “GLUE HERE” with <b>one zine upside down</b>, so that both spines are on the same side.',
      'fmt.tb2.name': 'Tête-bêche 7 × 10 cm',
      'fmt.tb2.desc': 'Two 7-page zines on two A4 sheets, glued back to back with one upside down: two covers',
      'fmt.tb2.note': '<b>Two zines in one, with two covers. It uses two A4 sheets.</b> Pages 1–7 are the first zine and 8–14 the second. They are glued by their back covers, one upside down: flip the zine head over heels to read the other one. Each page measures about 7.4 × 10.5&nbsp;cm.',
      'fmt.tb2.tip': 'Print <b>sheet 1</b> and <b>sheet 2</b> on two landscape A4 sheets, on one side only, at 100&nbsp;% and 300&nbsp;dpi (no “fit to page”). Fold and cut each one like an 8-page zine. Then glue together the two sides marked “GLUE HERE” with <b>one zine upside down</b>, so that both spines are on the same side.',
      'fmt.dd.name': 'Dos-à-dos 7 × 10 cm',
      'fmt.dd.desc': 'Two 7-page zines on two A4 sheets, glued back to back with their spines on opposite sides',
      'fmt.dd.note': '<b>Two zines back to back, both upright. It uses two A4 sheets.</b> Pages 1–7 are the first zine and 8–14 the second. They are glued by their back covers, with the spines on opposite sides: turn the zine over like a page to read the other one. Each page measures about 7.4 × 10.5&nbsp;cm.',
      'fmt.dd.tip': 'Print <b>sheet 1</b> and <b>sheet 2</b> on two landscape A4 sheets, on one side only, at 100&nbsp;% and 300&nbsp;dpi (no “fit to page”). Fold and cut each one like an 8-page zine. Then glue together the two sides marked “GLUE HERE” with <b>both zines upright</b>, so that the spines are on opposite sides.',
      'fmt.8x2p.name': '8 pages, double-sided',
      'fmt.8x2p.desc': '16-page zine: 8 on each side of an A4 sheet',
      'fmt.batch.name': 'From PDF or ZIP',
      'fmt.batch.desc': 'Turns an A4 PDF or a ZIP of images into several 8-page zines',

      'sheetN': 'Sheet {n}',
      'sideA': 'Side A',
      'sideB': 'Side B',

      'mode.recorte': 'Crop and centre',
      'mode.ajustar-alto': 'Fit to height',
      'mode.ajustar-ancho': 'Fit to width',

      'page': 'P. {n}',
      'page.cover': 'cover',
      'page.back': 'back cover',
      'page.end1': 'end of 1st',
      'page.start2': 'start of 2nd',
      'page.end2': 'end of 2nd',
      'page.cover1': '1st cover',
      'page.cover2': '2nd cover',
      'page.aria': 'Image for page {n}',
      'page.mode.aria': 'Fit for page {n}',
      'page.drop': 'Drag or tap to add image {n}',
      'page.loading': 'Loading…',
      'page.remove': 'Remove image',

      'counter': '{a} of {b} images',
      'addMany': '+ Add several images',
      'reset': 'Reset all',
      'hint.swap': 'Drag one image onto another to swap them. Formats: JPG, PNG, WebP (and HEIC on Safari).',
      'modes.legend': 'Default fit mode',
      'modes.recorte': 'Fill to the edges and centre',
      'modes.alto': 'Fit to height',
      'modes.ancho': 'Fit to width',
      'modes.apply': 'Apply to all pages',
      'create': 'MAKE ZINE',
      'creating': 'MAKING…',
      'instructions': 'Folding and assembly instructions',

      'alert.notImages': 'Some files are not images and were ignored.',
      'alert.noSlots': 'No more free slots: some images were not added.',
      'alert.cantOpen': 'Could not open “{name}”. Try JPG or PNG.',
      'confirm.reset': 'Remove all images?',
      'alert.wait': 'Wait until the images finish loading.',
      'alert.addOne': 'Add at least one image.',
      'confirm.missing': '{n} images are missing. Those pages will be left blank. Continue?',
      'alert.failed': 'Something went wrong while making the zine: ',
      'alert.cantDo': 'Could not finish: ',

      'result.title': 'Zine preview',
      'download.png': 'Download PNG (300 dpi)',
      'download.pngSide': 'Download PNG {side} (300 dpi)',
      'download.a3': 'Download PNG for A3',
      'download.a3.rec': 'Download PNG for A3 (recommended)',
      'download.a4': 'Download PNG for A4',
      'download.pdf': 'Download PDF to share',
      'download.pdf.hint': 'The PDF is for reading on screen and sharing, not for printing: one zine page after another, in order.',
      'tip.duplex': 'Print <b>side A</b> on one side and <b>side B</b> on the other side of the same A4 sheet (double-sided, flip on short edge), at 100&nbsp;% and 300&nbsp;dpi. ',
      'tip.single': 'Print on landscape A4, at 100&nbsp;% and 300&nbsp;dpi (no “fit to page”). ',
      'tip.follow': 'Then follow the <a href="{href}" target="_blank" rel="noopener">folding and assembly instructions</a>.',
      'tip.see': 'See the <a href="{href}" target="_blank" rel="noopener">folding and assembly instructions</a>.',

      'batch.aria': 'Make zines from a PDF or a ZIP',
      'batch.drop': 'Drop a PDF or a ZIP of portrait images here, or tap to choose one',
      'batch.hint': 'Each PDF page (or each image in the ZIP, in name order) becomes one zine page, centre-cropped to A4 proportions (1:1.414). 8-page zines are made.',
      'batch.legend': 'Binding',
      'batch.ring': '<b>Ring-bound</b>: separate 8-page zines, to join with rings or a spiral.',
      'batch.glue': '<b>Glued</b>: the last page of each zine is glued to the first page of the next one (7 + 6 + … + 7 content pages). Glue pages are numbered.',
      'batch.create': 'MAKE ZINES',
      'batch.cancel': 'Cancel',
      'batch.opening': 'Opening {name}…',
      'batch.cantOpen': 'Could not open “{name}”: {msg}',
      'batch.unit.pdf': 'pages',
      'batch.unit.zip': 'images',
      'batch.summary.one': '{name}: {count} {unit}. 1 zine will be made.',
      'batch.summary.many': '{name}: {count} {unit}. {n} zines will be made ({plan} content pages).',
      'batch.summary.single': ' It fits in a single zine, so it has no glue pages.',
      'batch.cancelled': 'Cancelled.',
      'batch.failed': 'Something went wrong while making the zines: ',
      'batch.done.one': '1 zine made',
      'batch.done.many': '{n} zines made',
      'batch.zipAll': 'Download all (ZIP with {n} PNG)',
      'batch.caption.pdf': 'Zine {n} · pp. {a}–{b}',
      'batch.caption.zip': 'Zine {n} · imgs. {a}–{b}',
      'batch.tip.glue': 'Print each PNG on landscape A4, at 100&nbsp;% and 300&nbsp;dpi, and fold each zine as usual. Then glue the last page of each zine to the first page of the next one: both carry the same number.',
      'batch.tip.ring': 'Print each PNG on landscape A4, at 100&nbsp;% and 300&nbsp;dpi, fold each zine as usual and bind them with rings or a spiral.',
      'batch.tip.more': ' See the <a href="{href}" target="_blank" rel="noopener">instructions</a> and how to fold <a href="assets/instr-8p.svg" target="_blank" rel="noopener">each 8-page zine</a>.',
      'batch.progress.page': 'Zine {k} of {n}: page {p} of {total}',
      'batch.progress.saving': 'Zine {k} of {n}: saving PNG…',
      'batch.progress.done': 'Done',
      'err.pdfReader': 'Could not load the PDF reader',
      'err.zipReader': 'Could not load the ZIP reader',
      'err.zipEmpty': 'The ZIP contains no JPG, PNG or WebP images.',
      'err.type': 'Upload a PDF or ZIP file.',
      'err.emptyImage': 'Empty image',

      // Marcas impresas en el papel
      'print.cut': '✂ CUT',
      'print.glue': 'GLUE HERE',
      'print.glueNext': ['to the first page', 'of zine {n}'],
      'print.gluePrev': ['to the last page', 'of zine {n}'],
      'print.gTb': ['GLUE HERE', 'to the other zine,', 'upside down'],
      'print.gDd': ['GLUE HERE', 'to the other zine,', 'both upright'],
      'print.g14.1': ['GLUE HERE', 'to the hatched cover', 'of mini zine 2'],
      'print.g14.2': ['GLUE HERE', 'to the hatched back cover', 'of mini zine 1'],
      'print.gMini.1': ['GLUE HERE', 'to the start', 'of mini zine 2'],
      'print.gMini.2': ['GLUE HERE', 'to the end', 'of mini zine 1']
    },

    es: {
      'meta.title': 'Fanzinesque · Crea tu fanzine en un solo folio A4',
      'claim': 'Crea tu fanzine en un solo A4. Tus archivos no salen de tu ordenador.',
      'nav.formats': 'Formato del fanzine',
      'pages.aria': 'Páginas del fanzine',
      'lang.label': 'Idioma',

      'fmt.8p.name': '8 páginas',
      'fmt.8p.desc': 'Fanzine de 8 páginas en un solo A4',
      'fmt.16p.name': '16 páginas',
      'fmt.16p.desc': 'Fanzine de 16 páginas en un solo A4 o A3',
      'fmt.16p.tip': 'Imprime en A4 o A3 <b>vertical</b>, por una sola cara, al 100&nbsp;% (sin «ajustar a la página») y con el PNG de tu tamaño de papel. Corta solo por las <b>tres líneas discontinuas largas</b>, sin llegar al borde contrario. Dobla en acordeón, pasa la página 16 alrededor del lomo hasta la parte de atrás y pega su dorso en blanco con el dorso de la 15.',
      'fmt.16pl.name': '16 páginas apaisadas',
      'fmt.16pl.desc': 'Fanzine apaisado de 16 páginas en un solo A4 o A3',
      'fmt.16pl.tip': 'Imprime en A4 o A3 <b>apaisado</b>, por una sola cara, al 100&nbsp;% (sin «ajustar a la página») y con el PNG de tu tamaño de papel. Corta solo por las <b>tres líneas discontinuas largas</b>, sin llegar al borde contrario. Dobla en acordeón, pasa la página 16 alrededor del lomo hasta la parte de atrás y pega su dorso en blanco con el dorso de la 15.',
      'fmt.14p.name': '14 páginas apaisadas',
      'fmt.14p.desc': 'Dos minifanzines apaisados de 7 páginas que se pegan entre sí',
      'fmt.14p.tip': 'Imprime en A4 o A3 apaisado, al 100&nbsp;% (sin «ajustar a la página») y con el PNG de tu tamaño de papel. Corta primero por la <b>línea central gruesa</b>: salen dos tiras. Dobla y corta cada tira como un fanzine de 8 páginas y pega la página rayada del primero con la página rayada del segundo.',
      'variant.legend': 'Qué sale del folio',
      'variant.14p': '<b>Un fanzine de 14 páginas</b>: dos minifanzines de 7 que se pegan entre sí.',
      'variant.2x8p': '<b>Dos fanzines iguales de 8 páginas</b>: las mismas 8 imágenes repetidas en las dos mitades, sin pegar nada.',
      'fmt.2x8pl.name': 'Dos de 8 páginas apaisadas',
      'fmt.2x8pl.desc': 'Dos fanzines apaisados iguales de 8 páginas en una sola hoja',
      'fmt.2x8pl.note': '<b>Añade 8 imágenes y salen dos fanzines iguales de la misma hoja.</b> Cada página mide unos 7,4 × 5,2&nbsp;cm en A4, o 10,5 × 7,4&nbsp;cm en A3.',
      'fmt.2x8pl.tip': 'Imprime en A4 o A3 apaisado, por una sola cara, al 100&nbsp;% (sin «ajustar a la página») y con el PNG de tu tamaño de papel. Corta primero por la <b>línea central gruesa</b>: salen dos tiras iguales. Dobla y corta cada tira como un fanzine de 8 páginas. Son dos fanzines independientes: no hay que pegar nada.',
      'fmt.26p.name': '26 páginas mini',
      'fmt.26p.desc': 'Dos minifanzines de 13 páginas en una sola hoja que se pegan entre sí',
      'fmt.26p.note': '<b>Funciona mejor en A3.</b> El resultado es muy «mini»: cada página mide unos 5,2 × 7,4&nbsp;cm en A3 y solo 3,7 × 5,2&nbsp;cm en A4.',
      'fmt.26p.tip': 'Mejor en <b>A3</b>: en A4 cada página mide solo 3,7 × 5,2&nbsp;cm. Imprime en apaisado, por una sola cara, con el PNG de tu tamaño de papel. Corta primero por la <b>línea central gruesa</b>: salen dos tiras. En cada tira, corta solo las <b>dos líneas discontinuas</b> del pliegue central (las caras rayadas sin texto no se separan y quedan escondidas dentro). Dobla las dos y pega entre sí las dos caras que dicen «PEGAR AQUÍ».',
      'fmt.tb.name': 'Tête-bêche 5 × 7 cm',
      'fmt.tb.desc': 'Dos fanzines de 7 páginas en un solo A4 o A3, pegados por detrás con uno cabeza abajo: dos portadas',
      'fmt.tb.note': '<b>Dos fanzines en uno, con dos portadas.</b> Las páginas 1–7 son el primero y las 8–14 el segundo. Se pegan por la contraportada, uno cabeza abajo: para leer el otro, voltea el fanzine de arriba abajo. Cada página mide unos 5,2 × 7,4&nbsp;cm en A4, o 7,4 × 10,5&nbsp;cm en A3.',
      'fmt.tb.tip': 'Imprime en A4 o A3 <b>vertical</b>, por una sola cara, al 100&nbsp;% (sin «ajustar a la página») y con el PNG de tu tamaño de papel. Corta primero por la <b>línea central gruesa</b>: salen dos mitades. Dobla y corta cada una como un fanzine de 8 páginas. Después pega entre sí las dos caras que dicen «PEGAR AQUÍ» con <b>uno de los fanzines cabeza abajo</b>, de modo que los dos lomos queden en el mismo lado.',
      'fmt.tb2.name': 'Tête-bêche 7 × 10 cm',
      'fmt.tb2.desc': 'Dos fanzines de 7 páginas en dos A4, pegados por detrás con uno cabeza abajo: dos portadas',
      'fmt.tb2.note': '<b>Dos fanzines en uno, con dos portadas. Usa dos A4.</b> Las páginas 1–7 son el primero y las 8–14 el segundo. Se pegan por la contraportada, uno cabeza abajo: para leer el otro, voltea el fanzine de arriba abajo. Cada página mide unos 7,4 × 10,5&nbsp;cm.',
      'fmt.tb2.tip': 'Imprime la <b>hoja 1</b> y la <b>hoja 2</b> en dos A4 apaisados, por una sola cara, al 100&nbsp;% y a 300&nbsp;ppp (sin «ajustar a la página»). Dobla y corta cada una como un fanzine de 8 páginas. Después pega entre sí las dos caras que dicen «PEGAR AQUÍ» con <b>uno de los fanzines cabeza abajo</b>, de modo que los dos lomos queden en el mismo lado.',
      'fmt.dd.name': 'Dos-à-dos 7 × 10 cm',
      'fmt.dd.desc': 'Dos fanzines de 7 páginas en dos A4, pegados por detrás con los lomos en lados opuestos',
      'fmt.dd.note': '<b>Dos fanzines espalda con espalda, los dos derechos. Usa dos A4.</b> Las páginas 1–7 son el primero y las 8–14 el segundo. Se pegan por la contraportada, con los lomos en lados opuestos: para leer el otro, gira el fanzine como si pasaras una página. Cada página mide unos 7,4 × 10,5&nbsp;cm.',
      'fmt.dd.tip': 'Imprime la <b>hoja 1</b> y la <b>hoja 2</b> en dos A4 apaisados, por una sola cara, al 100&nbsp;% y a 300&nbsp;ppp (sin «ajustar a la página»). Dobla y corta cada una como un fanzine de 8 páginas. Después pega entre sí las dos caras que dicen «PEGAR AQUÍ» con <b>los dos fanzines derechos</b>, de modo que los lomos queden en lados opuestos.',
      'fmt.8x2p.name': '8 páginas a doble cara',
      'fmt.8x2p.desc': 'Fanzine de 16 páginas: 8 por cada cara de un A4',
      'fmt.batch.name': 'Desde PDF o ZIP',
      'fmt.batch.desc': 'Convierte un PDF A4 o un ZIP de imágenes en varios fanzines de 8 páginas',

      'sheetN': 'Hoja {n}',
      'sideA': 'Cara A',
      'sideB': 'Cara B',

      'mode.recorte': 'Recortar y centrar',
      'mode.ajustar-alto': 'Ajustar al alto',
      'mode.ajustar-ancho': 'Ajustar al ancho',

      'page': 'Pág. {n}',
      'page.cover': 'portada',
      'page.back': 'contraportada',
      'page.end1': 'fin del 1º',
      'page.start2': 'inicio del 2º',
      'page.end2': 'fin del 2º',
      'page.cover1': 'portada del 1º',
      'page.cover2': 'portada del 2º',
      'page.aria': 'Imagen para la página {n}',
      'page.mode.aria': 'Ajuste de la página {n}',
      'page.drop': 'Arrastra o pulsa para añadir la imagen {n}',
      'page.loading': 'Cargando…',
      'page.remove': 'Quitar imagen',

      'counter': '{a} de {b} imágenes',
      'addMany': '+ Añadir varias imágenes',
      'reset': 'Resetear todo',
      'hint.swap': 'Arrastra una imagen sobre otra para intercambiarlas. Formatos: JPG, PNG, WebP (y HEIC en Safari).',
      'modes.legend': 'Modo de ajuste por defecto',
      'modes.recorte': 'Ajustar a los bordes y centrar',
      'modes.alto': 'Ajustar al alto',
      'modes.ancho': 'Ajustar al ancho',
      'modes.apply': 'Aplicar a todas las páginas',
      'create': 'CREAR ZINE',
      'creating': 'CREANDO…',
      'instructions': 'Instrucciones de doblado y montaje',

      'alert.notImages': 'Algunos archivos no son imágenes y se han ignorado.',
      'alert.noSlots': 'No hay más huecos libres: algunas imágenes no se han añadido.',
      'alert.cantOpen': 'No se ha podido abrir «{name}». Prueba con JPG o PNG.',
      'confirm.reset': '¿Quitar todas las imágenes?',
      'alert.wait': 'Espera a que terminen de cargar las imágenes.',
      'alert.addOne': 'Añade al menos una imagen.',
      'confirm.missing': 'Faltan {n} imágenes. Esas páginas quedarán en blanco. ¿Continuar?',
      'alert.failed': 'Algo ha fallado al crear el zine: ',
      'alert.cantDo': 'No se ha podido completar: ',

      'result.title': 'Previsualización del zine',
      'download.png': 'Descargar PNG (300 ppp)',
      'download.pngSide': 'Descargar PNG {side} (300 ppp)',
      'download.a3': 'Descargar PNG para A3',
      'download.a3.rec': 'Descargar PNG para A3 (recomendado)',
      'download.a4': 'Descargar PNG para A4',
      'download.pdf': 'Descargar PDF para compartir',
      'download.pdf.hint': 'El PDF es para leer en pantalla y compartir, no para imprimir: las páginas del fanzine una tras otra, en orden.',
      'tip.duplex': 'Imprime la <b>cara A</b> por un lado y la <b>cara B</b> por el otro de la misma hoja A4 (doble cara, volteo por el borde corto), al 100&nbsp;% y a 300&nbsp;ppp. ',
      'tip.single': 'Imprime en A4 apaisado, al 100&nbsp;% y a 300&nbsp;ppp (sin «ajustar a la página»). ',
      'tip.follow': 'Luego sigue las <a href="{href}" target="_blank" rel="noopener">instrucciones de doblado y montaje</a>.',
      'tip.see': 'Mira las <a href="{href}" target="_blank" rel="noopener">instrucciones de doblado y montaje</a>.',

      'batch.aria': 'Crear fanzines desde un PDF o un ZIP',
      'batch.drop': 'Arrastra aquí un PDF o un ZIP con imágenes en vertical, o pulsa para elegirlo',
      'batch.hint': 'Cada página del PDF (o cada imagen del ZIP, por orden de nombre) será una página del fanzine, recortada al centro a proporción A4 (1:1,414). Se generan fanzines de 8 páginas.',
      'batch.legend': 'Encuadernación',
      'batch.ring': '<b>Anillables</b>: fanzines de 8 páginas independientes, para unir con anillas o espiral.',
      'batch.glue': '<b>Pegables</b>: la última página de cada fanzine se pega con la primera del siguiente (7 + 6 + … + 7 páginas de contenido). Las páginas de pegado van numeradas.',
      'batch.create': 'CREAR FANZINES',
      'batch.cancel': 'Cancelar',
      'batch.opening': 'Abriendo {name}…',
      'batch.cantOpen': 'No se ha podido abrir «{name}»: {msg}',
      'batch.unit.pdf': 'páginas',
      'batch.unit.zip': 'imágenes',
      'batch.summary.one': '{name}: {count} {unit}. Se creará 1 fanzine.',
      'batch.summary.many': '{name}: {count} {unit}. Se crearán {n} fanzines ({plan} páginas de contenido).',
      'batch.summary.single': ' Cabe en un solo fanzine, así que no lleva páginas de pegado.',
      'batch.cancelled': 'Cancelado.',
      'batch.failed': 'Algo ha fallado al crear los fanzines: ',
      'batch.done.one': '1 fanzine creado',
      'batch.done.many': '{n} fanzines creados',
      'batch.zipAll': 'Descargar todos (ZIP con {n} PNG)',
      'batch.caption.pdf': 'Fanzine {n} · págs. {a}–{b}',
      'batch.caption.zip': 'Fanzine {n} · imgs. {a}–{b}',
      'batch.tip.glue': 'Imprime cada PNG en A4 apaisado, al 100&nbsp;% y a 300&nbsp;ppp, y dobla cada fanzine como siempre. Después pega la última página de cada fanzine con la primera del siguiente: las dos llevan el mismo número.',
      'batch.tip.ring': 'Imprime cada PNG en A4 apaisado, al 100&nbsp;% y a 300&nbsp;ppp, dobla cada fanzine como siempre y únelos con anillas o espiral.',
      'batch.tip.more': ' Mira las <a href="{href}" target="_blank" rel="noopener">instrucciones</a> y cómo se dobla <a href="assets/instr-8p.svg" target="_blank" rel="noopener">cada fanzine de 8 páginas</a>.',
      'batch.progress.page': 'Fanzine {k} de {n}: página {p} de {total}',
      'batch.progress.saving': 'Fanzine {k} de {n}: guardando PNG…',
      'batch.progress.done': 'Listo',
      'err.pdfReader': 'No se pudo cargar el lector de PDF',
      'err.zipReader': 'No se pudo cargar el lector de ZIP',
      'err.zipEmpty': 'El ZIP no contiene imágenes JPG, PNG o WebP.',
      'err.type': 'Sube un archivo PDF o ZIP.',
      'err.emptyImage': 'Imagen vacía',

      'print.cut': '✂ CORTAR',
      'print.glue': 'PEGAR AQUÍ',
      'print.glueNext': ['con la primera página', 'del fanzine {n}'],
      'print.gluePrev': ['con la última página', 'del fanzine {n}'],
      'print.gTb': ['PEGAR AQUÍ', 'con el otro fanzine', 'cabeza abajo'],
      'print.gDd': ['PEGAR AQUÍ', 'con el otro fanzine', 'los dos derechos'],
      'print.g14.1': ['PEGAR AQUÍ', 'con la portada rayada', 'del 2º minifanzine'],
      'print.g14.2': ['PEGAR AQUÍ', 'con la contraportada rayada', 'del 1º minifanzine'],
      'print.gMini.1': ['PEGAR AQUÍ', 'con el principio', 'del 2º minifanzine'],
      'print.gMini.2': ['PEGAR AQUÍ', 'con el final', 'del 1º minifanzine']
    }
  };

  const LANGS = ['en', 'es'];
  const KEY = 'fanzinesque-lang';

  function detect() {
    try {
      const saved = localStorage.getItem(KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* almacenamiento no disponible */ }
    const prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    return prefs.some((l) => /^es\b/i.test(l)) ? 'es' : 'en';
  }

  let lang = detect();
  const listeners = [];

  function fill(str, params) {
    return str.replace(/\{(\w+)\}/g, (m, k) => (params && k in params ? params[k] : m));
  }

  /** Devuelve el texto (o array de líneas) de "key" en el idioma actual. */
  function t(key, params) {
    const v = (STRINGS[lang] && STRINGS[lang][key]) ?? STRINGS.en[key] ?? key;
    return Array.isArray(v) ? v.map((s) => fill(s, params)) : fill(v, params);
  }

  /** Aplica los textos a los elementos con data-i18n / data-i18n-html / data-i18n-attr. */
  function applyDom(root = document) {
    document.documentElement.lang = lang;
    document.title = t('meta.title');
    root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    root.querySelectorAll('[data-i18n-html]').forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':');
        if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
      });
    });
    root.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  }

  function setLang(l) {
    if (!LANGS.includes(l) || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* nada */ }
    applyDom();
    listeners.forEach((fn) => fn(lang));
  }

  FZ.t = t;
  FZ.i18n = {
    get lang() { return lang; },
    setLang,
    applyDom,
    onChange: (fn) => listeners.push(fn)
  };
})();
