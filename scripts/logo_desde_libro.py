"""Recorta las versiones del logo (p. 12) y la carita (p. 10) del brand book, sin redibujar.
Uso: python scripts/logo_desde_libro.py "ruta/al/brand book.pdf"
Cuando haya SVG originales, sustituyen a estos PNG."""
import sys, io, pymupdf, numpy as np
from PIL import Image

PALETA = [(0xF2,0x54,0x2D),(0xF7,0xA8,0xCC),(0x42,0x10,0x2F),(0xFF,0xFA,0xF5),(0xFF,0xB8,0x1C),(0x9A,0xD7,0xE8)]

def pagina(doc, n):
    xref = doc[n-1].get_images(full=True)[0][0]
    pix = pymupdf.Pixmap(doc, xref)
    if pix.n > 3: pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    return Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")

def quitar_fondo(img):
    a = np.asarray(img, dtype=np.float32)
    fondo = a[5,5].copy()
    mejor_err = np.full(a.shape[:2], np.inf); alfa = np.zeros(a.shape[:2]); color = np.zeros_like(a)
    for c in PALETA:
        v = np.array(c, np.float32) - fondo
        if np.dot(v, v) < 900: continue
        t = np.clip(((a - fondo) @ v) / np.dot(v, v), 0, 1)
        err = np.linalg.norm(a - (fondo + t[...,None]*v), axis=2)
        m = err < mejor_err
        mejor_err[m] = err[m]; alfa[m] = t[m]; color[m] = c
    alfa[alfa < .04] = 0; alfa[alfa > .96] = 1
    out = Image.fromarray(np.dstack([color, alfa*255]).astype(np.uint8), "RGBA")
    return out.crop(out.getchannel("A").getbbox())

doc = pymupdf.open(sys.argv[1])
p12 = pagina(doc, 12)
cols = [(256,1321),(1386,2451),(2516,3581)]; filas = [(464,978),(1171,1675)]
nombres = [["leche","mamey","zarzamora"],["chicle","mango","oscuro"]]
for f,(y0,y1) in enumerate(filas):
    for c,(x0,x1) in enumerate(cols):
        im = quitar_fondo(p12.crop((x0+60, y0+45, x1-60, y1-45)))
        im.save(f"public/marca/logo-{nombres[f][c]}.png", optimize=True)
        print(nombres[f][c], im.size)
p10 = pagina(doc, 10)
# tarjeta "carita": segunda de la fila, sobre mango
k = p10.width / 1456
carita = quitar_fondo(p10.crop((int(440*k), int(215*k), int(695*k), int(490*k))))
lado = max(carita.size); lienzo = Image.new("RGBA", (lado,lado))
lienzo.paste(carita, ((lado-carita.width)//2, (lado-carita.height)//2))
lienzo.resize((192,192), Image.LANCZOS).save("public/marca/carita.png", optimize=True)
