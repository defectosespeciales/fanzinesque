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

def zigzag(x, y, w, h, n, cls='paper'):
    """Acordeón visto de lado: n tramos."""
    pts = [(x + w * i / n, y + (h if i % 2 else 0)) for i in range(n + 1)]
    return polyline(pts, cls).replace('class="paper"', 'class="paper" fill="none" style="fill:none"')

# ---------------------------------------------------------------------------
# Viñetas comunes (todas dibujan dentro de una caja PW x PH con origen 0,0)
# ---------------------------------------------------------------------------
def p_fold_long(cols=4, rows=2, w=190, h=120, back=False, hatch=()):
    """Hoja con pliegue horizontal central: doblar arriba sobre abajo."""
    x, y = (PW - w) / 2, (PH - h) / 2 + 10
    s = sheet(x, y, w, h, cols, rows, 'back' if back else 'paper', creases=False, hatch=hatch)
    s += line(x - 8, y + h / 2, x + w + 8, y + h / 2, 'fold')
    s += curved(x + w - 30, y + 18, x + w - 30, y + h - 14, bend=-0.55)
    return s

def p_creases(cols=4, rows=2, w=190, h=120, hatch=()):
    """Hoja abierta con todos los pliegues marcados y flechas en cada pliegue vertical."""
    x, y = (PW - w) / 2, (PH - h) / 2 + 10
    s = sheet(x, y, w, h, cols, rows, hatch=hatch)
    for c in range(1, cols):
        xx = x + w * c / cols
        s += curved(xx - 22, y - 8, xx + 22, y - 8, bend=-0.5)
    return s

def p_slit(w=190, h=120, hatch=()):
    """Doblada por la mitad (2 columnas visibles) y corte desde el pliegue."""
    hw = w / 2
    x, y = (PW - hw) / 2 + 10, (PH - h) / 2 + 10
    s = rect(x + 5, y + 5, hw, h, 'back')
    s += sheet(x, y, hw, h, 2, 2, creases=False)
    s += line(x + hw / 2, y, x + hw / 2, y + h, 'fold')
    s += line(x, y + h / 2, x + hw / 2, y + h / 2, 'cut')
    s += scissors(x + hw / 2 + 24, y + h / 2, 180, 1.05)
    return s

def p_open_slit(w=190, h=120, hatch=()):
    x, y = (PW - w) / 2, (PH - h) / 2 + 10
    s = sheet(x, y, w, h, 4, 2, creases=False, hatch=hatch)
    s += line(x - 8, y + h / 2, x + w / 4, y + h / 2, 'fold')
    s += line(x + 3 * w / 4, y + h / 2, x + w + 8, y + h / 2, 'fold')
    s += line(x + w / 4, y + h / 2, x + 3 * w / 4, y + h / 2, 'cut')
    s += curved(x + w - 22, y + 16, x + w - 22, y + h - 14, bend=-0.55)
    return s

def p_push(w=176, h=56, landscape=False):
    """Tira doblada a lo largo, de pie y en perspectiva: al empujar los extremos
    hacia dentro, el centro se abre como una caja."""
    H = 70                         # alto de la tira
    dy = lambda p: (p[0], p[1] + H)
    L0, A = (34, 92), (96, 86)     # ala izquierda
    K, F = (146, 66), (150, 112)   # esquina trasera y delantera de la caja
    B, R0 = (204, 84), (250, 90)   # ala derecha
    s = ''
    # caras traseras de la caja (interior, más oscuras)
    s += poly([A, K, dy(K), dy(A)], 'dark') + poly([K, B, dy(B), dy(K)], 'back')
    # alas
    s += poly([L0, A, dy(A), dy(L0)], 'paper') + poly([B, R0, dy(R0), dy(B)], 'paper')
    # caras delanteras
    s += poly([A, F, dy(F), dy(A)], 'paper') + poly([F, B, dy(B), dy(F)], 'back')
    # pliegues en las aristas verticales
    for p in (A, F, B):
        s += line(p[0], p[1] + 4, p[0], p[1] + H - 4, 'fold')
    # flechas: empujar los extremos hacia el centro
    yb = L0[1] + H + 26
    s += straight(L0[0] - 6, yb, L0[0] + 34, yb)
    s += straight(R0[0] + 6, yb, R0[0] - 34, yb)
    return s

def p_cross(arm=58, thick=36, landscape=False):
    """Las cuatro hojas en pie alrededor del lomo central (en perspectiva) y
    flechas que las cierran en librito."""
    H = 104
    dy = lambda p: (p[0], p[1] + H)
    C = (140, 60)                                   # arista central (lomo)
    BL, BR = (50, 48), (230, 48)                    # hojas de atrás
    FL, FR = (88, 80), (194, 78)                    # hojas de delante
    s = ''
    s += poly([C, BL, dy(BL), dy(C)], 'back') + poly([C, BR, dy(BR), dy(C)], 'dark')
    s += poly([C, FL, dy(FL), dy(C)], 'paper') + poly([C, FR, dy(FR), dy(C)], 'back')
    s += line(C[0], C[1], C[0], C[1] + H, 'cut')
    # flechas: cerrar las hojas
    s += curved(BL[0] - 14, BL[1] + H - 20, BL[0] + 14, BL[1] + H + 26, bend=-0.6)
    s += curved(BR[0] + 14, BR[1] + 30, BR[0] - 4, BR[1] - 18, bend=-0.6)
    return s

def p_booklet(landscape=False, front='paper'):
    if landscape:
        w, h = 118, 82
    else:
        w, h = 82, 116
    return booklet((PW - w) / 2 - 6, (PH - h) / 2 + 4, w, h, front)

def p_duplex():
    """Impresión a doble cara: cara clara, flecha de giro por el borde largo, cara gris."""
    w, h = 104, 72
    x1, y = 22, (PH - h) / 2 + 10
    x2 = PW - w - 22
    s = sheet(x1, y, w, h, 4, 2, creases=False)
    s += sheet(x2, y, w, h, 4, 2, 'back', creases=False)
    # flecha de volteo por el borde largo (eje horizontal)
    s += path(f'M{x1 + w/2:.1f},{y - 12:.1f} C{x1 + w/2:.1f},{y - 58:.1f} {x2 + w/2:.1f},{y - 58:.1f} {x2 + w/2:.1f},{y - 12:.1f}', 'arrow')
    return s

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

# --- 8 páginas -------------------------------------------------------------
steps8 = [p_fold_long(), p_creases(), p_slit(), p_open_slit(), p_push(), p_cross(), p_booklet()]
compose(steps8, 'instr-8p.svg')

# --- 8 páginas a doble cara ------------------------------------------------
compose([p_duplex()] + steps8, 'instr-8x2p.svg')

# --- 16 páginas ------------------------------------------------------------
def p16_cut():
    w, h = 176, 140
    x, y = (PW - w) / 2, (PH - h) / 2 + 4
    s = sheet(x, y, w, h, 4, 4, creases=False)
    cw, ch = w / 4, h / 4
    s += line(x + cw, y, x + cw, y + 3 * ch, 'cut')
    s += line(x + 2 * cw, y + ch, x + 2 * cw, y + h, 'cut')
    s += line(x + 3 * cw, y, x + 3 * cw, y + 3 * ch, 'cut')
    s += scissors(x + cw, y - 14, 90, 0.8)
    s += scissors(x + 2 * cw, y + h + 13, -90, 0.75)
    s += scissors(x + 3 * cw, y - 14, 90, 0.8)
    return s

def zz(pts):
    return polyline(pts, 'paper').replace('class="paper"', 'fill="none" stroke="#333" stroke-width="2.6" stroke-linejoin="round"')

def p16_hfold():
    """Plegar en acordeón por las líneas horizontales (perfil en zigzag a la derecha)."""
    w, h = 140, 124
    x, y = 34, (PH - h) / 2 + 12
    cw, ch = w / 4, h / 4
    s = rect(x, y, w, h, 'paper')
    for c in range(1, 4): s += line(x + c * cw, y, x + c * cw, y + h, 'cell')
    s += line(x + cw, y, x + cw, y + 3 * ch, 'paper') + line(x + 2 * cw, y + ch, x + 2 * cw, y + h, 'paper')
    s += line(x + 3 * cw, y, x + 3 * cw, y + 3 * ch, 'paper')
    for r in range(1, 4): s += line(x - 6, y + r * ch, x + w + 6, y + r * ch, 'fold')
    zx = x + w + 30
    s += zz([(zx + (0 if i % 2 == 0 else 26), y + i * ch) for i in range(5)])
    s += straight(zx + 13, y - 26, zx + 13, y - 6) + straight(zx + 13, y + h + 26, zx + 13, y + h + 6)
    return s

def p16_vfold():
    """Queda una tira de 4 celdas: plegarla en acordeón por las líneas verticales."""
    w, h = 176, 46
    x, y = (PW - w) / 2, 62
    s = ''
    for i in range(3, 0, -1): s += rect(x + i * 3, y + i * 3, w, h, 'paper')
    s += rect(x, y, w, h, 'paper')
    for c in range(1, 4): s += line(x + c * w / 4, y - 6, x + c * w / 4, y + h + 6, 'fold')
    zy = y + h + 40
    s += zz([(x + i * w / 4, zy + (0 if i % 2 == 0 else 26)) for i in range(5)])
    s += straight(x - 30, zy + 13, x - 8, zy + 13) + straight(x + w + 30, zy + 13, x + w + 8, zy + 13)
    return s

compose([p16_cut(), p16_hfold(), p16_vfold(), p_booklet()], 'instr-16p.svg')

# --- 14 páginas apaisadas --------------------------------------------------
def p14_cut():
    w, h = 190, 140
    x, y = (PW - w) / 2, (PH - h) / 2 + 12
    s = sheet(x, y, w, h, 4, 4, creases=False, hatch=((1, 0), (0, 2)))
    s += line(x - 6, y + h / 2, x + w + 6, y + h / 2, 'cut')
    s += scissors(x - 20, y + h / 2, 0, 0.95)
    return s

def p14_split():
    w, h = 190, 64
    x = (PW - w) / 2
    s = sheet(x, 46, w, h, 4, 2, creases=False, hatch=((1, 0),))
    s += sheet(x, 126, w, h, 4, 2, creases=False, hatch=((0, 0),))
    s += straight(PW / 2 - 40, 118, PW / 2 - 40, 112, 'arrow') if False else ''
    s += straight(x + w + 14, 92, x + w + 14, 70) + straight(x + w + 14, 144, x + w + 14, 166)
    return s

def p14_mini():
    # cada tira se dobla como un fanzine de 8: pliegue, ranura, cruz (resumen)
    s = ''
    w, h = 110, 44
    x, y = 24, 70
    s += sheet(x, y, w, h, 4, 2, creases=True, hatch=((1, 0),))
    s += line(x + w / 4, y + h / 2, x + 3 * w / 4, y + h / 2, 'cut')
    s += straight(x + w + 10, y + h / 2, x + w + 36, y + h / 2)
    # cruz pequeña apaisada
    cx, cy, a, t = x + w + 88, y + h / 2, 34, 22
    s += rect(cx - t / 2, cy - a - t / 2, t, a, 'paper') + rect(cx - t / 2, cy + t / 2, t, a, 'back')
    s += rect(cx - a - t / 2, cy - t / 2, a, t, 'back') + rect(cx + t / 2, cy - t / 2, a, t, 'paper')
    s += rect(cx - t / 2, cy - t / 2, t, t, 'dark')
    # x2: dos tiras apiladas
    s += sheet(x + 4, y + 86, w, h, 4, 2, creases=True, hatch=((0, 0),))
    s += line(x + 4 + w / 4, y + 86 + h / 2, x + 4 + 3 * w / 4, y + 86 + h / 2, 'cut')
    s += straight(x + w + 14, y + 86 + h / 2, x + w + 40, y + 86 + h / 2)
    cy2 = y + 86 + h / 2
    s += rect(cx - t / 2, cy2 - t / 2 - 18, t, 18, 'paper') + rect(cx - t / 2, cy2 + t / 2, t, 18, 'back')
    s += rect(cx - a - t / 2, cy2 - t / 2, a, t, 'back') + rect(cx + t / 2, cy2 - t / 2, a, t, 'paper')
    s += rect(cx - t / 2, cy2 - t / 2, t, t, 'dark')
    return s

def p14_glue():
    w, h = 74, 54
    y = 80
    s = booklet(20, y, w, h, 'hatch', layers=3)
    s += booklet(PW - w - 32, y, w, h, 'hatch', layers=3)
    s += glue(PW / 2 - 4, y - 18, 1.0)
    s += straight(20 + w + 14, y + h / 2, PW - w - 42, y + h / 2, 'arrow2')
    return s

def p14_done():
    w, h = 124, 84
    x, y = (PW - w) / 2 - 8, (PH - h) / 2 + 4
    s = ''
    for i in range(7, 0, -1): s += rect(x + i * 2.6, y + i * 2.6, w, h, 'paper')
    s += rect(x, y, w, h, 'paper') + line(x, y, x, y + h, 'cut')
    return s

def x2(svg):
    """Marca de 'repetir con las dos tiras': dos tiras pequeñas apiladas en la esquina."""
    b = ''
    for i in (1, 0):
        b += rect(46 + i * 6, 12 + i * 6, 38, 14, 'paper')
        b += rect(46 + i * 6 + 9.5, 12 + i * 6, 9.5, 7, 'hatch')
    return svg + b

hs = ((1, 0),)
compose([p14_cut(), p14_split(),
         x2(p_fold_long(hatch=hs)), x2(p_creases(hatch=hs)), x2(p_slit()), x2(p_open_slit(hatch=hs)),
         x2(p_push()), x2(p_cross()),
         p14_glue(), p14_done()], 'instr-14p.svg')

# --- Pegables --------------------------------------------------------------
def pp_sheets():
    s = ''
    w, h = 120, 84
    x, y = 28, 62
    for i in range(2, -1, -1): s += sheet(x + i * 9, y + i * 9, w, h, 4, 2, creases=False)
    s += straight(x + w + 30, y + h / 2 + 9, x + w + 62, y + h / 2 + 9)
    bx = x + w + 74
    for i in range(2, -1, -1): s += booklet(bx + i * 9, y + i * 9, 38, 54, 'paper', layers=1)
    return s

def pp_glue():
    """Vista de canto: los librillos en fila, con las caras rayadas enfrentadas,
    cola entre ellos y flechas que los juntan."""
    bw, bh, gap = 34, 112, 40
    n = 3
    total = n * bw + (n - 1) * gap
    x0, y = (PW - total) / 2, 62
    s = ''
    for k in range(n):
        x = x0 + k * (bw + gap)
        s += rect(x, y, bw, bh, 'paper')
        for i in range(1, 5):
            xx = x + i * bw / 5
            s += line(xx, y + 4, xx, y + bh - 4, 'cell')
        if k > 0: s += rect(x, y, 7, bh, 'hatch')
        if k < n - 1: s += rect(x + bw - 7, y, 7, bh, 'hatch')
    for k in range(n - 1):
        gx = x0 + k * (bw + gap) + bw + gap / 2
        s += glue(gx, y + bh / 2, 0.9)
    s += straight(x0 - 30, y + bh / 2, x0 - 6, y + bh / 2)
    s += straight(x0 + total + 30, y + bh / 2, x0 + total + 6, y + bh / 2)
    return s

def pp_marks():
    # contraportada de uno y portada del siguiente, con la misma marca, cara a cara
    w, h = 82, 112
    s = booklet(24, 66, w, h, 'paper', layers=2)
    s += rect(24, 66, w, h, 'hatch')
    s += f'<circle cx="{24 + w/2}" cy="{66 + h/2}" r="18" class="mark"/><circle cx="{24 + w/2}" cy="{66 + h/2}" r="4" class="ink"/>'
    s += booklet(PW - w - 34, 66, w, h, 'paper', layers=2)
    s += rect(PW - w - 34, 66, w, h, 'hatch')
    s += f'<circle cx="{PW - w/2 - 34}" cy="{66 + h/2}" r="18" class="mark"/><circle cx="{PW - w/2 - 34}" cy="{66 + h/2}" r="4" class="ink"/>'
    s += glue(PW / 2 - 4, 60, 1.0)
    s += straight(24 + w + 14, 122, PW - w - 44, 122, 'arrow2')
    return s

def pp_done():
    w, h = 82, 116
    x, y = (PW - w) / 2 - 14, (PH - h) / 2 + 2
    s = ''
    for i in range(10, 0, -1): s += rect(x + i * 2.6, y + i * 2.6, w, h, 'paper')
    s += rect(x, y, w, h, 'paper') + line(x, y, x, y + h, 'cut')
    return s

compose([pp_sheets(), pp_marks(), pp_glue(), pp_done()], 'instr-pegables.svg')

# --- Anillables ------------------------------------------------------------
def pa_holes():
    w, h = 82, 116
    x, y = (PW - w) / 2 - 10, (PH - h) / 2 + 4
    s = ''
    for i in range(4, 0, -1): s += rect(x + i * 6, y + i * 6, w, h, 'paper')
    s += rect(x, y, w, h, 'paper') + line(x, y, x, y + h, 'cut')
    for k in range(4):
        hy = y + 18 + k * (h - 36) / 3
        s += f'<circle cx="{x + 12}" cy="{hy:.1f}" r="4.5" class="hole"/>'
    s += straight(x - 40, y + h / 2, x - 8, y + h / 2)
    return s

def pa_rings():
    w, h = 82, 116
    x, y = (PW - w) / 2 - 4, (PH - h) / 2 + 4
    s = ''
    for i in range(6, 0, -1): s += rect(x + i * 3, y + i * 3, w, h, 'paper')
    s += rect(x, y, w, h, 'paper') + line(x, y, x, y + h, 'cut')
    for k in range(4):
        hy = y + 18 + k * (h - 36) / 3
        s += f'<ellipse cx="{x + 8}" cy="{hy:.1f}" rx="16" ry="9" class="ring"/>'
    return s

compose([pp_sheets(), pa_holes(), pa_rings()], 'instr-anillables.svg')

# --- 28 páginas mini (anillables) y 26 (pegables) --------------------------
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

def mini_x2(svg):
    """Marca de 'repetir con las dos tiras'."""
    b = ''.join(rect(46 + i * 6, 12 + i * 6, 38, 14, 'paper') for i in (1, 0))
    return svg + b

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

# A partir de aquí la tira se ve desde arriba, de canto. "back" = lado de las
# caras rayadas (arriba en el dibujo).
def edge(pts, w=3):
    return ('<polyline points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
            + f'" fill="none" stroke="#333" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')

def dot(x, y): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.6" class="ink"/>'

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

def mini_glue():
    w, h = 74, 104
    y = 74
    s = booklet(28, y, w, h, 'back', layers=3) + booklet(PW - w - 38, y, w, h, 'back', layers=3)
    s += glue(28 + w / 2, y + h / 2, 1.1) + glue(PW - w / 2 - 38, y + h / 2, 1.1)
    s += straight(28 + w + 16, y + h / 2, PW - w - 46, y + h / 2, 'arrow2')
    return s

def mini_steps(g):
    return [mini_cut(g), mini_split(g), mini_x2(mini_creases()), mini_x2(mini_slits()),
            mini_x2(mini_half()), mini_x2(mini_push()), mini_x2(mini_star()), mini_x2(mini_fan())]

compose(mini_steps((None, None)) + [pa_holes(), pa_rings()], 'instr-28p.svg')
compose(mini_steps((2, 5)) + [mini_glue(), pp_done()], 'instr-26p.svg')
