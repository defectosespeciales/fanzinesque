# © DFX 2026
# Uso: python3 tools/gen-instrucciones.py assets
"""Genera las instrucciones visuales de doblado (SVG, sin texto)."""
import math, sys, os
OUT = sys.argv[1]

PW, PH = 280, 220          # tamaño de cada viñeta
GAP = 50                   # hueco entre viñetas (con flecha)
MARGIN = 24
PER_ROW = 4

STYLE = """
<style>
  .frame{fill:#f6f6f6;stroke:#d0d0d0;stroke-width:1.5}
  .paper{fill:#fff;stroke:#333;stroke-width:2.4;stroke-linejoin:round}
  .back{fill:#d4d4d4;stroke:#333;stroke-width:2.4;stroke-linejoin:round}
  .dark{fill:#a9a9a9;stroke:#333;stroke-width:2.4;stroke-linejoin:round}
  .hatch{fill:url(#hatch);stroke:#333;stroke-width:2.4}
  .cell{fill:none;stroke:#bbb;stroke-width:1.2}
  .fold{fill:none;stroke:#555;stroke-width:2;stroke-dasharray:7 5}
  .cut{fill:none;stroke:#111;stroke-width:3.6}
  .arrow{fill:none;stroke:#111;stroke-width:2.6;stroke-linecap:round;marker-end:url(#ah)}
  .arrow2{fill:none;stroke:#111;stroke-width:2.6;stroke-linecap:round;marker-end:url(#ah);marker-start:url(#ah)}
  .next{fill:#333}
  .num{fill:#333}
  .numt{fill:#fff;font:bold 17px 'Courier New',Courier,monospace;text-anchor:middle;dominant-baseline:central}
  .ink{fill:#333}
  .glue{fill:#7a7a7a;stroke:#333;stroke-width:1.5}
  .ring{fill:none;stroke:#333;stroke-width:3}
  .hole{fill:#333}
  .mark{fill:#fff;stroke:#333;stroke-width:2}
</style>
<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 z" fill="#111"/>
  </marker>
  <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="9" height="9" fill="#fff"/><line x1="0" y1="0" x2="0" y2="9" stroke="#8a8a8a" stroke-width="3"/>
  </pattern>
</defs>
"""

def rect(x, y, w, h, cls='paper', extra=''):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" class="{cls}" {extra}/>'
def line(x1, y1, x2, y2, cls='fold'):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" class="{cls}"/>'
def path(d, cls):
    return f'<path d="{d}" class="{cls}"/>'
def poly(pts, cls='paper'):
    return '<polygon points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts) + f'" class="{cls}"/>'
def polyline(pts, cls='paper'):
    return '<polyline points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts) + f'" class="{cls}"/>'

def grid(x, y, w, h, cols, rows, cls='fold', skip=()):
    out = []
    for c in range(1, cols):
        xx = x + w * c / cols
        if ('v', c) not in skip: out.append(line(xx, y, xx, y + h, cls))
    for r in range(1, rows):
        yy = y + h * r / rows
        if ('h', r) not in skip: out.append(line(x, yy, x + w, yy, cls))
    return ''.join(out)

def sheet(x, y, w, h, cols, rows, cls='paper', creases=True, hatch=()):
    out = [rect(x, y, w, h, cls)]
    cw, ch = w / cols, h / rows
    for (c, r) in hatch:
        out.append(rect(x + c * cw, y + r * ch, cw, ch, 'hatch'))
    if creases: out.append(grid(x, y, w, h, cols, rows))
    else: out.append(grid(x, y, w, h, cols, rows, 'cell'))
    return ''.join(out)

def scissors(x, y, ang=0, s=1.0):
    """Tijeras con la punta hacia la derecha (ang en grados)."""
    return (f'<g transform="translate({x:.1f},{y:.1f}) rotate({ang}) scale({s})">'
            '<circle cx="-15" cy="-7" r="6" fill="#fff" stroke="#111" stroke-width="2.6"/>'
            '<circle cx="-15" cy="7" r="6" fill="#fff" stroke="#111" stroke-width="2.6"/>'
            '<path d="M-10,-4 L16,5 M-10,4 L16,-5" stroke="#111" stroke-width="3" stroke-linecap="round"/>'
            '<circle cx="0" cy="0" r="1.8" fill="#111"/></g>')

def glue(x, y, s=1.0):
    return (f'<g transform="translate({x:.1f},{y:.1f}) scale({s})">'
            '<path d="M0,-14 C6,-5 10,0 10,5 A10,10 0 0 1 -10,5 C-10,0 -6,-5 0,-14 Z" class="glue"/></g>')

def booklet(x, y, w, h, front='paper', layers=3, spine='left', mark=False):
    """Librito cerrado visto de frente, con el lomo a la izquierda (o arriba)."""
    out = []
    for i in range(layers, 0, -1):
        out.append(rect(x + i * 3.2, y + i * 3.2, w, h, 'paper'))
    out.append(rect(x, y, w, h, front))
    if spine == 'left':
        out.append(line(x, y, x, y + h, 'cut'))
    else:
        out.append(line(x, y, x + w, y, 'cut'))
    if mark: out.append(f'<circle cx="{x + w/2:.1f}" cy="{y + h/2:.1f}" r="{min(w,h)*0.17:.1f}" class="mark"/>'
                        f'<circle cx="{x + w/2:.1f}" cy="{y + h/2:.1f}" r="3" class="ink"/>')
    return ''.join(out)

def curved(x1, y1, x2, y2, bend=0.4, cls='arrow'):
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    dx, dy = x2 - x1, y2 - y1
    cx, cy = mx - dy * bend, my + dx * bend
    return path(f'M{x1:.1f},{y1:.1f} Q{cx:.1f},{cy:.1f} {x2:.1f},{y2:.1f}', cls)

def straight(x1, y1, x2, y2, cls='arrow'):
    return path(f'M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}', cls)

# ---------------------------------------------------------------------------
# Piezas comunes (cada viñeta se dibuja en una caja PW x PH con origen 0,0)
#   gris con gota = cara de pegado; gris liso = reverso sin imprimir
# ---------------------------------------------------------------------------
def x2(svg):
    """Marca de 'repetir con las dos tiras'."""
    b = ''.join(rect(46 + i * 6, 12 + i * 6, 38, 14, 'paper') for i in (1, 0))
    return svg + b

# Papel visto de canto.
def edge(pts, w=3):
    return ('<polyline points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
            + f'" fill="none" stroke="#333" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')

def dot(x, y): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.6" class="ink"/>'

def glue_cell(x, y, w, h):
    return rect(x, y, w, h, 'back') + glue(x + w / 2, y + h / 2 + 1, min(w, h) / 42)

def p_glue(w=74, h=104):
    """Dos librillos que se pegan por las caras grises."""
    y = (PH - h) / 2 + 16
    s = booklet(28, y, w, h, 'back', layers=3) + booklet(PW - w - 38, y, w, h, 'back', layers=3)
    s += glue(28 + w / 2, y + h / 2, 1.1) + glue(PW - w / 2 - 38, y + h / 2, 1.1)
    s += straight(28 + w + 16, y + h / 2, PW - w - 46, y + h / 2, 'arrow2')
    return s

def p_booklet(w=82, h=116):
    return booklet((PW - w) / 2 - 6, (PH - h) / 2 + 4, w, h)

def p_thick(w=82, h=116):
    """Librito grueso: varios librillos unidos."""
    x, y = (PW - w) / 2 - 14, (PH - h) / 2 + 2
    s = ''
    for i in range(10, 0, -1): s += rect(x + i * 2.6, y + i * 2.6, w, h, 'paper')
    return s + rect(x, y, w, h, 'paper') + line(x, y, x, y + h, 'cut')

# ---------------------------------------------------------------------------
# Composición
# ---------------------------------------------------------------------------
def compose(panels, name):
    n = len(panels)
    cols = min(PER_ROW, n)
    rows = math.ceil(n / cols)
    W = MARGIN * 2 + cols * PW + (cols - 1) * GAP
    H = MARGIN * 2 + rows * PH + (rows - 1) * GAP
    body = []
    for i, p in enumerate(panels):
        r, c = divmod(i, cols)
        x = MARGIN + c * (PW + GAP)
        y = MARGIN + r * (PH + GAP)
        body.append(f'<g transform="translate({x},{y})">')
        body.append(f'<rect x="0" y="0" width="{PW}" height="{PH}" rx="14" class="frame"/>')
        body.append(p)
        body.append(f'<circle cx="22" cy="22" r="14" class="num"/><text x="22" y="23" class="numt">{i + 1}</text>')
        body.append('</g>')
        if i < n - 1:
            if c < cols - 1:
                ax = x + PW + GAP / 2
                ay = y + PH / 2
                body.append(f'<path d="M{ax - 9},{ay - 13} L{ax + 9},{ay} L{ax - 9},{ay + 13} Z" class="next"/>')
            else:
                ax = W - MARGIN - 14
                ay = y + PH + GAP / 2
                body.append(f'<path d="M{ax - 13},{ay - 9} L{ax},{ay + 9} L{ax + 13},{ay - 9} Z" class="next"/>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img">'
           + STYLE + f'<rect width="{W}" height="{H}" fill="#fff"/>' + ''.join(body) + '</svg>')
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(svg)
    print(name, W, H)

# --- Doblado de 4 x 2 celdas -------------------------------------------------
# Lo usan los formatos de 8, 8 a doble cara y 14 páginas (cada una de sus tiras).
def fold_creases(w, h):
    """Marcar todos los pliegues."""
    x, y = (PW - w) / 2, (PH - h) / 2 + 14
    s = sheet(x, y, w, h, 4, 2)
    for c in range(1, 4):
        xx = x + w * c / 4
        s += curved(xx - 17, y - 8, xx + 17, y - 8, bend=-0.5)
    return s

def slit_sheet(x, y, w, h):
    s = sheet(x, y, w, h, 4, 2, creases=False)
    return s + line(x + w / 4, y + h / 2, x + 3 * w / 4, y + h / 2, 'cut')

def folded_cut(x, y, cw, ch):
    """Hoja doblada por la mitad, con el pliegue a la izquierda: se corta desde él."""
    s = rect(x, y, 2 * cw + 5, 2 * ch, 'back') + sheet(x, y, 2 * cw, 2 * ch, 2, 2, creases=False)
    return s + line(x, y + ch, x + cw, y + ch, 'cut') + scissors(x - 18, y + ch, 0, 0.9)

def fold_slit(landscape):
    """Cortar desde el pliegue y abrir: queda una ranura en el centro."""
    if landscape:
        cw, ch, y = 44, 31, 44
        x = (PW - 2 * cw) / 2
        s = folded_cut(x, y, cw, ch) + straight(PW / 2, y + 2 * ch + 7, PW / 2, y + 2 * ch + 24)
        return s + slit_sheet((PW - 4 * cw) / 2, y + 2 * ch + 32, 4 * cw, 2 * ch)
    cw, ch = 30, 42.4
    y = (PH - 2 * ch) / 2 + 8
    s = folded_cut(43, y, cw, ch) + straight(115, y + ch, 135, y + ch)
    return s + slit_sheet(145, y, 4 * cw, 2 * ch)

def fold_half(w, h):
    """Doblar a lo largo hacia atrás: lo impreso queda por fuera."""
    x, y = (PW - w) / 2 - 8, 40
    s = slit_sheet(x, y, w, h)
    s += line(x - 8, y + h / 2, x + w + 8, y + h / 2, 'fold')
    s += curved(x + w + 6, y + h - 8, x + w + 6, y + 10, bend=0.6)
    s += straight(x + w / 2, y + h + 8, x + w / 2, y + h + 26)
    yy = y + h + 36
    return s + rect(x + 5, yy - 5, w, h / 2, 'back') + sheet(x, yy, w, h / 2, 4, 1, creases=False)

def fold_push():
    """Desde arriba: al empujar los extremos, la ranura se abre en rombo."""
    y, d, m = 112, 30, PW / 2
    L0, L1, R1, R0 = 38, 88, PW - 88, PW - 38
    s = ''
    for p, q in ((L0, L1), (R1, R0)):
        s += edge([(p, y - 2), (q, y - 2)]) + edge([(p, y + 2), (q, y + 2)])
    s += poly([(L1, y), (m, y - d), (R1, y), (m, y + d)], 'paper')
    s += straight(m, y - d - 6, m, y - d - 28) + straight(m, y + d + 6, m, y + d + 28)
    return s + straight(8, y, 30, y) + straight(PW - 8, y, PW - 30, y)

def fold_cross():
    """Rombo cerrado del todo: cuatro hojas en cruz alrededor del lomo."""
    x, y, n = PW / 2, 108, 60
    s = edge([(x - n, y), (x + n, y)], 5) + edge([(x, y - n), (x, y + n)], 5) + dot(x, y)
    return s + straight(28, y, 70, y) + straight(PW - 28, y, PW - 70, y)

def fold_fan():
    """Las cuatro hojas giran alrededor del lomo y se cierran en librito."""
    cx, cy, r = PW / 2, 74, 92
    s = ''
    for a in (-6, 58, 122, 186):
        t = math.radians(a)
        s += edge([(cx, cy), (cx + r * math.cos(t), cy + r * math.sin(t))], 5)
    s += dot(cx, cy)
    s += curved(cx + r + 12, cy + 6, cx + 62, cy + r + 8, bend=-0.3)
    return s + curved(cx - r - 12, cy + 6, cx - 62, cy + r + 8, bend=0.3)

def fold_steps(landscape=False):
    big, small = ((232, 82), (220, 78)) if landscape else ((178, 126), (116, 82))
    return [fold_creases(*big), fold_slit(landscape), fold_half(*small),
            fold_push(), fold_cross(), fold_fan()]

# --- 8 páginas -------------------------------------------------------------
compose(fold_steps() + [p_booklet()], 'instr-8p.svg')

# --- 8 páginas a doble cara ------------------------------------------------
def p_duplex():
    """Cara A y cara B: la hoja se voltea de lado, como al pasar una página
    (en la impresora, "borde corto"), para que la 2 caiga detrás de la 1."""
    w, h = 102, 72
    x1, x2, y = 22, PW - 102 - 22, (PH - h) / 2 + 16
    s = sheet(x1, y, w, h, 4, 2, creases=False) + sheet(x2, y, w, h, 4, 2, 'back', creases=False)
    s += line(PW / 2, y - 14, PW / 2, y + h + 14)
    a, b, t = x1 + w / 2, x2 + w / 2, y - 12
    return s + path(f'M{a:.1f},{t:.1f} C{a:.1f},{t - 46:.1f} {b:.1f},{t - 46:.1f} {b:.1f},{t:.1f}', 'arrow')

def staples(x, y, h):
    return ''.join(line(x + 9, yy - 9, x + 9, yy + 9, 'cut') for yy in (y + 30, y + h - 30))

def p_staple(w=82, h=116):
    """Dos grapas junto al lomo. Hacen falta porque, al abrir los pliegues, el
    librito pasa a ser cuatro pliegos sueltos."""
    x, y = (PW - w) / 2 + 4, (PH - h) / 2 + 4
    s = booklet(x, y, w, h) + staples(x, y, h)
    for yy in (y + 30, y + h - 30):
        s += path(f'M{x - 48:.1f},{yy - 9:.1f} h-12 v18 h12', 'ring') + straight(x - 38, yy, x - 8, yy)
    return s

def p_open_folds(w=82, h=116):
    """Cortar los pliegues que cierran las hojas: arriba (páginas 2-3 y 10-11) y
    en el lado contrario al lomo (6-7 y 14-15)."""
    x, y = (PW - w) / 2 + 4, (PH - h) / 2 - 4
    s = booklet(x, y, w, h, layers=0) + staples(x, y, h)
    s += line(x - 6, y, x + w + 8, y, 'cut') + line(x + w, y - 8, x + w, y + h + 6, 'cut')
    return s + scissors(x - 24, y, 0, 0.95) + scissors(x + w, y + h + 24, -90, 0.95)

def p_stapled(w=82, h=116):
    x, y = (PW - w) / 2 - 12, (PH - h) / 2 - 2
    return booklet(x, y, w, h, layers=7) + staples(x, y, h)

compose([p_duplex()] + fold_steps() + [p_staple(), p_open_folds(), p_stapled()], 'instr-8x2p.svg')

# --- 16 páginas (vertical y apaisado) ----------------------------------------
# Misma colocación en los dos: 15 14 13 12 / 8 9 10 11 / 7 6 5 4 / 16 1 2 3.
def p16_sheet(x, y, w, h):
    """Los tres cortes, en serpiente: dos desde la izquierda y uno desde la derecha."""
    s = sheet(x, y, w, h, 4, 4, creases=False)
    for r, c in ((1, 0), (2, 1), (3, 0)):
        s += line(x + c * w / 4, y + r * h / 4, x + (c + 3) * w / 4, y + r * h / 4, 'cut')
    return s

def p16_creases(w, h):
    x, y = (PW - w) / 2 - 8, (PH - h) / 2 + 14
    s = sheet(x, y, w, h, 4, 4)
    k = min(17, w / 8)
    for i in range(1, 4):
        xx, yy = x + w * i / 4, y + h * i / 4
        s += curved(xx - k, y - 8, xx + k, y - 8, bend=-0.5)
        s += curved(x + w + 8, yy - 12, x + w + 8, yy + 12, bend=-0.6)
    return s

def p16_cut(w, h):
    x, y = (PW - w) / 2, (PH - h) / 2 + 2
    s = p16_sheet(x, y, w, h)
    for r in (1, 3): s += scissors(x - 18, y + r * h / 4, 0, 0.85)
    return s + scissors(x + w + 18, y + h / 2, 180, 0.85)

def accordion(pts, dx, dy, w=4):
    """Acordeón de canto; la banda gris marca el reverso sin imprimir."""
    back = ' '.join(f'{x + dx:.1f},{y + dy:.1f}' for x, y in pts)
    return (f'<polyline points="{back}" fill="none" stroke="#bdbdbd" stroke-width="5" stroke-linejoin="round"/>'
            + edge(pts, w))

def p16_vfold(w, h):
    """Acordeón por las líneas verticales. De canto, lo impreso mira hacia arriba."""
    x, y = (PW - w) / 2, (PH - h - 48) / 2 + 2
    s = p16_sheet(x, y, w, h)
    for c in range(1, 4): s += line(x + c * w / 4, y - 7, x + c * w / 4, y + h + 7)
    zy, d = y + h + 20, 22
    s += accordion([(x + i * w / 4, zy + d * (i % 2)) for i in range(5)], 0, 5)
    return s + straight(x - 36, zy + d / 2, x - 10, zy + d / 2) + straight(x + w + 36, zy + d / 2, x + w + 10, zy + d / 2)

def p16_hfold(w, h):
    """Queda una columna con el reverso por fuera; acordeón por las líneas horizontales."""
    x, y = 78, (PH - h) / 2 + 2
    s = ''
    for i in range(3, 0, -1): s += rect(x + i * 3, y + i * 3, w, h, 'paper')
    s += sheet(x, y, w, h, 1, 4, 'back', creases=False)
    for r in range(1, 4): s += line(x - 8, y + r * h / 4, x + w + 16, y + r * h / 4)
    zx = x + w + 46
    s += edge([(zx + 26 * (1 - i % 2), y + i * h / 4) for i in range(5)], 7)
    return s + straight(zx + 13, y - 26, zx + 13, y - 4) + straight(zx + 13, y + h + 26, zx + 13, y + h + 4)

def p16_wrap():
    """De canto: la 16 ha quedado delante de la portada; gira alrededor del lomo
    hasta la parte de atrás del taco."""
    cx, cy, n = PW / 2, 114, 96
    s = ''
    for i in range(-3, 4): s += edge([(cx, cy), (cx + 10, cy + i * 4.5), (cx + n, cy + i * 4.5)], 2.6)
    for k in (-1, 1):
        s += path(f'M{cx},{cy} L{cx + 12},{cy + k * 25} L{cx + n},{cy + k * 25}', 'fold')
    s += edge([(cx, cy), (cx - n, cy)], 5) + dot(cx, cy)
    s += path(f'M{cx + 44},{cy - 38} C{cx + 10},{cy - 74} {cx - 58},{cy - 66} {cx - 68},{cy - 12}', 'arrow')
    return s + path(f'M{cx - 68},{cy + 12} C{cx - 58},{cy + 66} {cx + 10},{cy + 74} {cx + 44},{cy + 38}', 'arrow')

def p16_glue(w, h):
    """Visto por detrás: el dorso de la 16 se pega sobre el dorso de la 15."""
    x, y = PW / 2 - w, (PH - h) / 2 + 16
    s = ''
    for i in range(3, 0, -1): s += rect(x - i * 3.2, y + i * 3.2, w, h, 'paper')
    s += rect(x, y, w, h, 'back') + rect(x + w, y, w, h, 'back')
    s += line(x + w, y, x + w, y + h, 'cut')
    s += glue(x + w / 2, y + h / 2, 1.1) + glue(x + 1.5 * w, y + h / 2, 1.1)
    a, b, t = x + 1.5 * w, x + w / 2, y - 8
    return s + path(f'M{a},{t} C{a},{t - 38} {b},{t - 38} {b},{t}', 'arrow')

def p16_steps(big, small, column, page):
    return [p16_creases(*big), p16_cut(*big), p16_vfold(*small), p16_hfold(*column),
            p16_wrap(), p16_glue(*page), p_booklet(*page)]

compose(p16_steps((108, 152), (96, 136), (38, 152), (74, 104)), 'instr-16p.svg')
compose(p16_steps((176, 124), (170, 120), (48, 136), (110, 78)), 'instr-16p-apaisado.svg')

# --- 14 páginas apaisadas --------------------------------------------------
def p14_strip(x, y, w, h, glue_col):
    return (sheet(x, y, w, h, 4, 2, creases=False)
            + glue_cell(x + glue_col * w / 4, y, w / 4, h / 2))

def p14_cut():
    w, h = 200, 142
    x, y = (PW - w) / 2 + 8, (PH - h) / 2 + 12
    s = p14_strip(x, y, w, h / 2, 1) + p14_strip(x, y + h / 2, w, h / 2, 0)
    s += line(x - 6, y + h / 2, x + w + 6, y + h / 2, 'cut')
    return s + scissors(x - 22, y + h / 2, 0, 0.95)

def p14_split():
    w, h = 200, 71
    x = (PW - w) / 2 - 10
    s = p14_strip(x, 42, w, h, 1) + p14_strip(x, 129, w, h, 0)
    return s + straight(x + w + 18, 88, x + w + 18, 64) + straight(x + w + 18, 154, x + w + 18, 178)

compose([p14_cut(), p14_split()] + [x2(p) for p in fold_steps(landscape=True)]
        + [p_glue(82, 58), p_thick(124, 88)], 'instr-14p.svg')

# --- Dos fanzines iguales de 8 páginas apaisadas ------------------------------
def p2x8_cut():
    w, h = 200, 142
    x, y = (PW - w) / 2 + 8, (PH - h) / 2 + 12
    s = ''.join(sheet(x, y + i * h / 2, w, h / 2, 4, 2, creases=False) for i in (0, 1))
    s += line(x - 6, y + h / 2, x + w + 6, y + h / 2, 'cut')
    return s + scissors(x - 22, y + h / 2, 0, 0.95)

def p2x8_split():
    w, h = 200, 71
    x = (PW - w) / 2 - 10
    s = sheet(x, 42, w, h, 4, 2, creases=False) + sheet(x, 129, w, h, 4, 2, creases=False)
    return s + straight(x + w + 18, 88, x + w + 18, 64) + straight(x + w + 18, 154, x + w + 18, 178)

def p2x8_done(w=96, h=68):
    """Dos libritos sueltos: no se pegan."""
    y = (PH - h) / 2 + 6
    return booklet(28, y, w, h) + booklet(PW - w - 38, y, w, h)

compose([p2x8_cut(), p2x8_split()] + [x2(p) for p in fold_steps(landscape=True)]
        + [p2x8_done()], 'instr-2x8p-apaisado.svg')

# --- Pegables y anillables (cada A4 es un fanzine de 8 páginas) --------------
def batch_sheets(glued=False):
    """Varios A4 impresos: cada uno se dobla como un fanzine de 8 páginas."""
    w, h, x, y, n = 112, 79, 22, 66, 3
    s = ''
    for i in range(n - 1, -1, -1): s += sheet(x + i * 8, y + i * 8, w, h, 4, 2, creases=False)
    if glued: s += glue_cell(x + w / 4, y, w / 4, h / 2)
    s += straight(x + w + 24, y + h / 2 + 8, x + w + 46, y + h / 2 + 8)
    for i in range(n - 1, -1, -1): s += booklet(x + w + 56 + i * 13, y + i * 13, 38, 54, layers=1)
    return s

def pp_glue():
    """De canto: los librillos en fila, con las caras de pegado enfrentadas."""
    bw, bh, gap, n = 34, 112, 40, 3
    total = n * bw + (n - 1) * gap
    x0, y = (PW - total) / 2, 62
    s = ''
    for k in range(n):
        x = x0 + k * (bw + gap)
        s += rect(x, y, bw, bh, 'paper')
        for i in range(1, 5): s += line(x + i * bw / 5, y + 4, x + i * bw / 5, y + bh - 4, 'cell')
        if k > 0: s += rect(x, y, 7, bh, 'back')
        if k < n - 1:
            s += rect(x + bw - 7, y, 7, bh, 'back') + glue(x + bw + gap / 2, y + bh / 2, 0.9)
    s += straight(x0 - 30, y + bh / 2, x0 - 6, y + bh / 2)
    return s + straight(x0 + total + 30, y + bh / 2, x0 + total + 6, y + bh / 2)

compose([batch_sheets(glued=True), p_glue(), pp_glue(), p_thick()], 'instr-pegables.svg')

def pa_holes():
    w, h = 82, 116
    x, y = (PW - w) / 2 - 2, (PH - h) / 2 - 2
    s = ''
    for i in range(3, -1, -1): s += rect(x + i * 7, y + i * 7, w, h, 'paper')
    s += line(x, y, x, y + h, 'cut')
    for k in range(4):
        s += f'<circle cx="{x + 12}" cy="{y + 18 + k * (h - 36) / 3:.1f}" r="4.5" class="hole"/>'
    return s + straight(x - 40, y + h / 2, x - 8, y + h / 2)

def pa_rings():
    w, h = 82, 116
    x, y = (PW - w) / 2 - 14, (PH - h) / 2 + 2
    s = p_thick(w, h)
    for k in range(4):
        s += f'<ellipse cx="{x + 4}" cy="{y + 18 + k * (h - 36) / 3:.1f}" rx="16" ry="8" class="ring"/>'
    return s

compose([batch_sheets(), pa_holes(), pa_rings()], 'instr-anillables.svg')

# --- 26 páginas mini -------------------------------------------------------
# Tira de 8 x 2 celdas. Rayado = cara escondida; gris con gota = cara de pegado.
HIDDEN = (3, 4)

def mini_strip(x, y, w, h, glue_col=None, slits=False, creases=False):
    cw, ch = w / 8, h / 2
    s = sheet(x, y, w, h, 8, 2, creases=creases, hatch=[(c, 1) for c in HIDDEN])
    if glue_col is not None:
        s += rect(x + glue_col * cw, y + ch, cw, ch, 'back')
        s += glue(x + (glue_col + 0.5) * cw, y + 1.5 * ch + 1, min(cw, ch) / 42)
    if slits:
        for c in (1, 5):
            s += line(x + c * cw, y + ch, x + (c + 2) * cw, y + ch, 'cut')
    return s

def mini_cut(g):
    w, h = 200, 142
    x, y = (PW - w) / 2 + 8, (PH - h) / 2 + 12
    s = mini_strip(x, y, w, h / 2, g[0]) + mini_strip(x, y + h / 2, w, h / 2, g[1])
    s += line(x - 6, y + h / 2, x + w + 6, y + h / 2, 'cut')
    return s + scissors(x - 22, y + h / 2, 0, 0.95)

def mini_split(g):
    w, h = 200, 71
    x = (PW - w) / 2 - 10
    s = mini_strip(x, 42, w, h, g[0]) + mini_strip(x, 129, w, h, g[1])
    s += straight(x + w + 18, 88, x + w + 18, 64) + straight(x + w + 18, 154, x + w + 18, 178)
    return s

def mini_creases():
    w, h = 232, 82
    x, y = (PW - w) / 2, (PH - h) / 2 + 14
    s = mini_strip(x, y, w, h, creases=True)
    for c in range(1, 8):
        xx = x + w * c / 8
        s += curved(xx - 11, y - 8, xx + 11, y - 8, bend=-0.6)
    return s

def mini_slits():
    w, h = 232, 82
    x, y = (PW - w) / 2, (PH - h) / 2 + 14
    s = mini_strip(x, y, w, h, slits=True)
    for c in (2, 6):
        s += scissors(x + c * w / 8, y - 20, 90, 0.85)
        s += line(x + c * w / 8, y - 2, x + c * w / 8, y + h / 2 - 5, 'fold')
    return s

def mini_half():
    """Doblar a lo largo hacia atrás: lo impreso queda por fuera."""
    w, h = 220, 82
    x, y = (PW - w) / 2 - 8, 40
    s = mini_strip(x, y, w, h, slits=True)
    s += line(x - 8, y + h / 2, x + w + 8, y + h / 2, 'fold')
    s += curved(x + w + 6, y + h - 8, x + w + 6, y + 10, bend=0.6)
    s += straight(x + w / 2, y + h + 8, x + w / 2, y + h + 26)
    yy = y + h + 36
    s += rect(x + 5, yy - 5, w, h / 2, 'back') + sheet(x, yy, w, h / 2, 8, 1, creases=False)
    return s

# A partir de aquí la tira se ve desde arriba, de canto. "hatch" = caras rayadas.
def mini_push():
    """Al empujar los extremos se abren dos rombos (las zonas cortadas)."""
    y, d = 112, 19
    L0, L1, L2 = 34, 62, 106
    R2, R1, R0 = PW - 106, PW - 62, PW - 34
    s = rect(L2, y - 11, R2 - L2, 9, 'hatch')
    for p, q in ((L0, L1), (L2, R2), (R1, R0)):
        s += edge([(p, y - 2), (q, y - 2)]) + edge([(p, y + 2), (q, y + 2)])
    for p, q in ((L1, L2), (R2, R1)):
        m = (p + q) / 2
        s += poly([(p, y), (m, y - d), (q, y), (m, y + d)], 'paper')
        s += straight(m, y - d - 6, m, y - d - 26) + straight(m, y + d + 6, m, y + d + 26)
    s += straight(6, y, 27, y) + straight(PW - 6, y, PW - 27, y)
    return s

def mini_star():
    """Rombos cerrados en hojas; el centro se dobla con las caras rayadas hacia dentro."""
    y, L, R, n = 104, 98, PW - 98, 44
    m = (L + R) / 2
    top = y + 34
    s = poly([(L + 7, y - 3), (m, top - 6), (R - 7, y - 3), (R - 14, y - 9), (m, top - 17), (L + 14, y - 9)], 'hatch')
    s += edge([(L, y), (m, top), (R, y)], 5)
    for p, k in ((L, -1), (R, 1)):
        s += edge([(p, y), (p + k * n, y)], 5)
        s += edge([(p, y), (p + k * 8, y - n)], 5) + edge([(p, y), (p + k * 8, y + n)], 5)
        s += dot(p, y)
    s += straight(m, y - 44, m, y + 8)
    s += straight(28, y + 72, 74, y + 72) + straight(PW - 28, y + 72, PW - 74, y + 72)
    return s

def mini_fan():
    """Las siete hojas alrededor del lomo, vistas desde arriba, y cómo se cierran."""
    cx, cy, r = PW / 2, 74, 92
    s = ''
    for i in range(7):
        t = math.radians(-6 + i * 32)
        s += edge([(cx, cy), (cx + r * math.cos(t), cy + r * math.sin(t))], 7 if i == 3 else 4)
    s += dot(cx, cy)
    s += curved(cx + r + 12, cy + 6, cx + 52, cy + r + 14, bend=-0.3)
    s += curved(cx - r - 12, cy + 6, cx - 52, cy + r + 14, bend=0.3)
    return s

def mini_steps(g):
    return [mini_cut(g), mini_split(g), x2(mini_creases()), x2(mini_slits()),
            x2(mini_half()), x2(mini_push()), x2(mini_star()), x2(mini_fan())]

compose(mini_steps((2, 5)) + [p_glue(), p_thick()], 'instr-26p.svg')

# --- Tête-bêche y dos-à-dos ---------------------------------------------------
def head(x, y, up=True, s=1.0):
    """Triángulo que señala hacia dónde queda la cabeza de la página."""
    k = -1 if up else 1
    return poly([(x - 9 * s, y - k * 7 * s), (x + 9 * s, y - k * 7 * s), (x, y + k * 8 * s)], 'ink')

def tb_half(x, y, w, h):
    return sheet(x, y, w, h, 4, 2, creases=False) + glue_cell(x + w / 4, y, w / 4, h / 2)

def tb_cut():
    w, h = 124, 175.4
    x, y = (PW - w) / 2 + 10, (PH - h) / 2
    s = tb_half(x, y, w, h / 2) + tb_half(x, y + h / 2, w, h / 2)
    s += line(x - 6, y + h / 2, x + w + 6, y + h / 2, 'cut')
    return s + scissors(x - 22, y + h / 2, 0, 0.95)

def tb_split():
    w, h = 120, 84.8
    x = (PW - w) / 2 - 4
    s = tb_half(x, 16, w, h) + tb_half(x, 119, w, h)
    return s + straight(x + w + 20, 70, x + w + 20, 42) + straight(x + w + 20, 150, x + w + 20, 178)

def pair_glue(flip):
    """Las dos contraportadas. Con la segunda cabeza abajo (tête-bêche) los lomos
    quedan enfrentados; con las dos derechas (dos-à-dos), en lados opuestos."""
    w, h, y = 74, 104, 68
    xa, xb = 40, PW - 40 - w
    s = ''
    for x, up in ((xa, True), (xb, not flip)):
        s += rect(x, y, w, h, 'back') + glue(x + w / 2, y + h / 2, 1.1)
        s += head(x + w / 2, y + (15 if up else h - 15), up)
        spine = x + w if up else x
        s += line(spine, y, spine, y + h, 'cut')
    s += straight(xa + w + 10, y + h / 2, xb - 10, y + h / 2, 'arrow2')
    if flip:  # el segundo se gira media vuelta antes de pegarlo
        s += path(f'M{xb + 6},{y - 10} C{xb + 14},{y - 40} {xb + w - 14},{y - 40} {xb + w - 4},{y - 12}', 'arrow')
    return s

def tb_done():
    """Se voltea de arriba abajo y aparece la otra portada, también derecha."""
    w, h, y = 72, 102, 62
    xa, xb = 34, PW - 46 - w
    s = ''
    for x in (xa, xb):
        s += booklet(x, y, w, h, layers=5) + head(x + w / 2, y + 18)
    s += dot(xa + w / 2, y + h / 2 + 6)
    s += dot(xb + w / 2 - 8, y + h / 2 + 6) + dot(xb + w / 2 + 8, y + h / 2 + 6)
    m = (xa + w + xb) / 2 + 6
    return s + path(f'M{m - 10},{y + h - 12} C{m + 18},{y + h - 26} {m + 18},{y + 26} {m - 10},{y + 12}', 'arrow')

compose([tb_cut(), tb_split()] + [x2(p) for p in fold_steps()] + [pair_glue(True), tb_done()],
        'instr-tete-beche.svg')

def dots(x, y, n):
    """Un punto = fanzine 1; dos puntos = fanzine 2."""
    return dot(x, y) if n == 1 else dot(x - 6, y) + dot(x + 6, y)

def pair_sheets():
    """Dos A4, uno por fanzine, cada uno con su cara de pegado."""
    w, h, y = 112, 79.2, 76
    s = ''
    for n, x in ((1, 20), (2, PW - 20 - w)):
        s += sheet(x, y, w, h, 4, 2, creases=False) + glue_cell(x + w / 4, y, w / 4, h / 2)
        s += dots(x + w / 2, y + h + 18, n)
    return s

def dd_done():
    """Se gira como al pasar una página y aparece la otra portada, también derecha."""
    w, h, y = 72, 102, 78
    xa, xb = 34, PW - 46 - w
    s = ''
    for x, n in ((xa, 1), (xb, 2)):
        s += booklet(x, y, w, h, layers=5) + head(x + w / 2, y + 18) + dots(x + w / 2, y + h / 2 + 6, n)
    a, b, t = xa + w / 2, xb + w / 2, y - 10
    return s + path(f'M{a},{t} C{a},{t - 38} {b},{t - 38} {b},{t}', 'arrow')

PAIR_FOLD = [pair_sheets()] + [x2(p) for p in fold_steps()]
compose(PAIR_FOLD + [pair_glue(True), tb_done()], 'instr-tete-beche-7x10.svg')
compose(PAIR_FOLD + [pair_glue(False), dd_done()], 'instr-dos-a-dos.svg')
