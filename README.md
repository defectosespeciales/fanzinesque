# Fanzinesque V.2 (JavaScript)

*English below first · [Versión en español más abajo](#español)*

## English

A4 zine maker. It runs **entirely in the browser**: no PHP, no server, no gallery, and your files are never uploaded or stored anywhere. The result downloads as a **300 dpi PNG**, ready to print.

**Use it online:** https://defectosespeciales.github.io/fanzinesque/ — or open `index.html` with a double click (it also works from `file://`).

It is bilingual: it starts in English, or in Spanish if your browser is set to Spanish, and you can switch with the EN/ES selector. The printed marks (“✂ CUT”, “GLUE HERE”…) come out in the chosen language.

### Modes
#### Manual
| Format | Output |
|---|---|
| 8 pages | 1 A4 PNG (3508 × 2480) |
| 16 pages | 1 A4 PNG |
| 14 landscape pages | 1 A4 PNG: two landscape 7-page mini zines (top half 1–7, bottom half 8–14) joined by gluing their hatched pages. It has a thicker centre cut line |
| 8 pages, double-sided | 2 PNG (side A and side B) |

#### From PDF or ZIP
Upload a **PDF** (any size, meant for A4) or a **ZIP of portrait images**. ZIP images are sorted by name in natural order (`img2` comes before `img10`); `__MACOSX` and hidden files are ignored. Each page or image becomes one zine page, **centre-cropped** to 1:1.414. Landscape pages are not rotated. **8-page** zines are always made.

- **Ring-bound**: 8 content pages per zine. The last one is filled with blank pages.
- **Glued**:
  - Zine 1: 7 content pages and page 8 marked “1”.
  - Middle zines: page 1 marked with the previous number, 6 content pages and page 8 marked with the next one.
  - Last zine: page 1 marked and up to 7 content pages (any spare slots blank at the end).
  - If everything fits in a single zine (8 pages or fewer), you get a normal one with no marks.
  - The mark is a number in a circle with “GLUE HERE” and “to the first/last page of zine N”. The two pages glued together carry the same number.

Download one PNG per zine, or **all of them in a ZIP**.

### Files
```
index.html
css/styles.css
js/i18n.js        English and Spanish texts (EN/ES selector)
js/templates.js   imposition templates (positions, rotations, guide lines)
js/render.js      Canvas engine
js/export.js      300 dpi PNG (pHYs chunk)
js/batch.js       PDF/ZIP reading, ring-bound/glued split, glue pages
js/batch-ui.js    PDF/ZIP mode interface
js/app.js         manual modes interface
vendor/pdf.min.js, pdf.worker.min.js   pdf.js 3.11.174 (Mozilla, Apache-2.0), with isEvalSupported: false
vendor/fflate.min.js                   fflate 0.8.4 (MIT): reads and writes ZIP
assets/           logo, icons and visual folding instructions (instr-*.svg)
```

### Publishing
- **Itch.io**: zip the contents of this folder (with `index.html` at the root) and upload it as an HTML project.
- **GitHub Pages / Cloudflare Pages / Netlify**: upload the folder as it is. There is no build step.

### License
- **Code** (`index.html`, `css/`, `js/`): © 2026 DFX · defectosespeciales.com. Released under the **GNU GPL v3 or later** (`GPL-3.0-or-later`); full text in [`LICENSE`](LICENSE). You may use, study, modify and redistribute it, but any derived version you publish must also be GPL and include its source code.
- **Logos and graphics** (`assets/`, `favicon.ico`): © 2026 DFX · defectosespeciales.com. Released under **Creative Commons Attribution-NonCommercial 4.0 International** (`CC BY-NC 4.0`); full text in [`assets/LICENSE-CC-BY-NC-4.0.txt`](assets/LICENSE-CC-BY-NC-4.0.txt). You may share and adapt them with credit, but not for commercial purposes.
- **Third-party libraries** (`vendor/`): keep their own licenses. pdf.js is Apache-2.0 and fflate is MIT, with their texts next to each one.
- The zines people make with the tool belong to them. These licenses do not apply to them.

---

## Español

Generador de fanzines en A4. Funciona **entero en el navegador**: no hay PHP, ni servidor, ni galería, y los archivos del usuario no se suben ni se guardan en ningún sitio. El resultado se descarga en **PNG a 300 ppp**, listo para imprenta.

**Úsalo en línea:** https://defectosespeciales.github.io/fanzinesque/ — o abre `index.html` con doble clic (también funciona desde `file://`).

Es bilingüe: arranca en inglés, o en español si el navegador está en español, y se puede cambiar con el selector EN/ES. Las marcas impresas («✂ CORTAR», «PEGAR AQUÍ»…) salen en el idioma elegido.

### Modos
#### Manuales (como la V.1, sin flipbook ni PDF)
| Formato | Salida |
|---|---|
| 8 páginas | 1 PNG A4 (3508 × 2480) |
| 16 páginas | 1 PNG A4 |
| 14 páginas apaisadas | 1 PNG A4: dos minifanzines apaisados de 7 páginas (mitad superior 1–7, mitad inferior 8–14) que se unen pegando sus páginas rayadas. Lleva una línea de corte central más gruesa |
| 8 páginas a doble cara | 2 PNG (cara A y cara B) |

#### Desde PDF o ZIP (nuevo)
Se sube un **PDF** (cualquier tamaño, pensado para A4) o un **ZIP de imágenes en vertical**. Las imágenes del ZIP se ordenan por nombre en orden natural (`img2` va antes que `img10`) y se ignoran `__MACOSX` y los archivos ocultos. Cada página o imagen pasa a ser una página de fanzine, **recortada al centro** a 1:1,414. Las apaisadas no se giran. Siempre se generan fanzines de **8 páginas**.

- **Anillables**: 8 páginas de contenido por fanzine. El último se completa con páginas en blanco.
- **Pegables**:
  - Fanzine 1: 7 de contenido y la pág. 8 marcada «1».
  - Intermedios: la pág. 1 marcada con el número anterior, 6 de contenido y la pág. 8 marcada con el siguiente.
  - Último: la pág. 1 marcada y hasta 7 de contenido (los huecos que sobren, en blanco al final).
  - Si todo cabe en un solo fanzine (8 páginas o menos), sale uno normal sin marcas.
  - La marca es un número en un círculo con «PEGAR AQUÍ» y «con la primera/última página del fanzine N». Las dos páginas que se pegan llevan el mismo número.

Descarga: un PNG por fanzine, o **todos en un ZIP**.

### Archivos
```
index.html
css/styles.css
js/templates.js   plantillas de imposición (posiciones, giros, líneas guía)
js/render.js      motor de Canvas
js/export.js      PNG a 300 ppp (bloque pHYs)
js/batch.js       lectura de PDF/ZIP, reparto anillable/pegable, páginas de pegado
js/batch-ui.js    interfaz del modo PDF/ZIP
js/app.js         interfaz de los modos manuales
js/i18n.js        textos en inglés y español (selector EN/ES)
vendor/pdf.min.js, pdf.worker.min.js   pdf.js 3.11.174 (Mozilla, Apache-2.0), con isEvalSupported: false
vendor/fflate.min.js                   fflate 0.8.4 (MIT): leer y crear ZIP
assets/           logo, iconos e instrucciones visuales de doblado (instr-*.svg)
```

### Publicar
- **Itch.io**: haz un ZIP con el contenido de esta carpeta (con `index.html` en la raíz) y súbelo como proyecto HTML.
- **GitHub Pages / Cloudflare Pages / Netlify**: sube la carpeta tal cual. No hay paso de compilación.

### Licencia
- **Código** (`index.html`, `css/`, `js/`): © 2026 DFX · defectosespeciales.com. Se distribuye bajo **GNU GPL v3 o posterior** (`GPL-3.0-or-later`), con el texto completo en [`LICENSE`](LICENSE). Puedes usarlo, estudiarlo, modificarlo y redistribuirlo, pero cualquier versión derivada que publiques tiene que llevar también la GPL y su código fuente.
- **Logos y gráficos** (`assets/`, `favicon.ico`): © 2026 DFX · defectosespeciales.com. Se distribuyen bajo **Creative Commons Atribución-NoComercial 4.0 Internacional** (`CC BY-NC 4.0`), con el texto completo en [`assets/LICENSE-CC-BY-NC-4.0.txt`](assets/LICENSE-CC-BY-NC-4.0.txt). Puedes compartirlos y adaptarlos citando la autoría, pero no con fines comerciales.
- **Librerías de terceros** (`vendor/`): conservan sus propias licencias. pdf.js va bajo Apache-2.0 y fflate bajo MIT, con sus textos junto a cada una.
- Los fanzines que crea cada persona con la herramienta son suyos. Estas licencias no se aplican a ellos.
