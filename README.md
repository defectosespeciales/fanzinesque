# Fanzinesque V.2 (JavaScript)

Generador de fanzines en A4. Funciona **entero en el navegador**: no hay PHP, ni servidor, ni galería, y los archivos del usuario no se suben ni se guardan en ningún sitio. El resultado se descarga en **PNG a 300 ppp**, listo para imprenta.

Para probarlo, abre `index.html` con doble clic. También funciona desde `file://`.

## Modos
### Manuales (como la V.1, sin flipbook ni PDF)
| Formato | Salida |
|---|---|
| 8 páginas | 1 PNG A4 (3508 × 2480) |
| 16 páginas | 1 PNG A4 |
| 14 páginas apaisadas | 1 PNG A4: dos minifanzines apaisados de 7 páginas (mitad superior 1–7, mitad inferior 8–14) que se unen pegando sus páginas rayadas. Lleva una línea de corte central más gruesa |
| 8 páginas a doble cara | 2 PNG (cara A y cara B) |

### Desde PDF o ZIP (nuevo)
Se sube un **PDF** (cualquier tamaño, pensado para A4) o un **ZIP de imágenes en vertical**. Las imágenes del ZIP se ordenan por nombre en orden natural (`img2` va antes que `img10`) y se ignoran `__MACOSX` y los archivos ocultos. Cada página o imagen pasa a ser una página de fanzine, **recortada al centro** a 1:1,414. Las apaisadas no se giran. Siempre se generan fanzines de **8 páginas**.

- **Anillables**: 8 páginas de contenido por fanzine. El último se completa con páginas en blanco.
- **Pegables**:
  - Fanzine 1: 7 de contenido y la pág. 8 marcada «1».
  - Intermedios: la pág. 1 marcada con el número anterior, 6 de contenido y la pág. 8 marcada con el siguiente.
  - Último: la pág. 1 marcada y hasta 7 de contenido (los huecos que sobren, en blanco al final).
  - Si todo cabe en un solo fanzine (8 páginas o menos), sale uno normal sin marcas.
  - La marca es un número en un círculo con «PEGAR AQUÍ» y «con la primera/última página del fanzine N». Las dos páginas que se pegan llevan el mismo número.

Descarga: un PNG por fanzine, o **todos en un ZIP**.

## Archivos
```
index.html
css/styles.css
js/templates.js   plantillas de imposición (posiciones, giros, líneas guía)
js/render.js      motor de Canvas
js/export.js      PNG a 300 ppp (bloque pHYs)
js/batch.js       lectura de PDF/ZIP, reparto anillable/pegable, páginas de pegado
js/batch-ui.js    interfaz del modo PDF/ZIP
js/app.js         interfaz de los modos manuales
vendor/pdf.min.js, pdf.worker.min.js   pdf.js 3.11.174 (Mozilla, Apache-2.0), con isEvalSupported: false
vendor/fflate.min.js                   fflate 0.8.4 (MIT): leer y crear ZIP
assets/           logo, iconos e instrucciones visuales de doblado (instr-*.svg)
```

## Publicar
- **Itch.io**: haz un ZIP con el contenido de esta carpeta (con `index.html` en la raíz) y súbelo como proyecto HTML.
- **GitHub Pages / Cloudflare Pages / Netlify**: sube la carpeta tal cual. No hay paso de compilación.

## Licencia
- **Código** (`index.html`, `css/`, `js/`): © 2026 DFX · defectosespeciales.com. Se distribuye bajo **GNU GPL v3 o posterior** (`GPL-3.0-or-later`), con el texto completo en [`LICENSE`](LICENSE). Puedes usarlo, estudiarlo, modificarlo y redistribuirlo, pero cualquier versión derivada que publiques tiene que llevar también la GPL y su código fuente.
- **Logos y gráficos** (`assets/`, `favicon.ico`): © 2026 DFX · defectosespeciales.com. Se distribuyen bajo **Creative Commons Atribución-NoComercial 4.0 Internacional** (`CC BY-NC 4.0`), con el texto completo en [`assets/LICENSE-CC-BY-NC-4.0.txt`](assets/LICENSE-CC-BY-NC-4.0.txt). Puedes compartirlos y adaptarlos citando la autoría, pero no con fines comerciales.
- **Librerías de terceros** (`vendor/`): conservan sus propias licencias. pdf.js va bajo Apache-2.0 y fflate bajo MIT, con sus textos junto a cada una.
- Los fanzines que crea cada persona con la herramienta son suyos. Estas licencias no se aplican a ellos.

