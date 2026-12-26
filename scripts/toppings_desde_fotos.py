import sys, json, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
F, P = sys.argv[1], sys.argv[2]
salida = f"{P}/public/capas"; man = json.load(open(f"{salida}/capas.json"))
foto = lambda n: np.array(Image.open(f"{F}/{n}.png").convert("RGB"))

def guardar(nombre, a, ancho=None):
    im = Image.fromarray(a); im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 50 else 0).getbbox())
    ancho = ancho or im.width
    h = round(im.height * ancho / im.width)
    im.resize((ancho, h), Image.LANCZOS).save(f"{salida}/{nombre}.webp", quality=90, method=6); man[nombre] = {"w": ancho, "h": h}

def mascara(forma, pts, suave=1.2):  # polígono con borde suave (dibujado a 4x para que no salga dentado)
    m = Image.new("L", (forma[1]*4, forma[0]*4), 0)
    ImageDraw.Draw(m).polygon([(x*4, y*4) for x, y in pts], fill=255)
    return np.array(m.resize((forma[1], forma[0]), Image.LANCZOS).filter(ImageFilter.GaussianBlur(suave)))

def recorte(rgb, pts, nombre, ancho=None):
    guardar(nombre, np.dstack([rgb, mascara(rgb.shape, pts)]), ancho)

Z = lambda x0, y0, k, pts: [(x0 + x/k, y0 + y/k) for x, y in pts]
recorte(foto("mango"), Z(430, 590, 2, [(36,600),(50,540),(76,455),(96,425),(102,405),(150,290),(168,248),(238,174),(258,142),(440,72),(494,68),(552,100),(574,93),(640,140),(692,186),(697,204),(722,198),(784,310),(766,326),(803,340),(832,466),(820,482),(830,556),(800,612),(745,668),(660,704),(560,728),(440,740),(330,740),(230,728),(110,698),(52,650)]), "ing-mango", 360)
z = foto("zarzamora")
recorte(z, Z(440, 660, 2, [(52,400),(70,365),(98,330),(125,300),(175,272),(215,266),(262,262),(300,250),(345,278),(385,285),(430,335),(446,375),(468,400),(470,470),(455,505),(425,560),(385,590),(335,622),(300,632),(255,648),(200,640),(150,636),(122,600),(75,578),(70,520),(52,480)]), "ing-zarzamora-1", 300)
recorte(z, Z(440, 660, 2, [(470,385),(490,330),(515,285),(550,255),(580,225),(625,222),(662,212),(700,225),(740,252),(775,285),(795,312),(818,370),(815,400),(826,445),(805,490),(775,530),(730,562),(680,568),(625,572),(575,548),(532,525),(500,490),(475,440)]), "ing-zarzamora-2", 300)

# mamey: el vaso tapa su orilla izquierda; se completa la silueta con la misma pulpa
m = foto("mamey")
contorno = Z(500, 340, 2, [(118,168),(170,128),(250,98),(330,84),(418,96),(448,90),(515,115),(545,140),(600,175),(645,240),(668,290),(695,360),(702,440),(696,520),(668,600),(625,680),(575,745),(505,815),(420,865),(340,892),(250,898),(170,880),(100,852),(52,826),(34,780),(34,660),(44,520),(56,380),(80,250)])
vaso = Z(500, 340, 2, [(0,0),(96,0),(120,190),(150,230),(152,300),(205,318),(186,390),(150,520),(100,700),(48,830),(0,960)])
tapa = cv2.bitwise_and(mascara(m.shape, contorno, 0), mascara(m.shape, vaso, 0))
tapa = cv2.dilate((tapa > 40).astype(np.uint8)*255, np.ones((7, 7), np.uint8))
# se rellena reflejando la pulpa que está justo a la derecha del borde del vaso
r = m.copy()
for y in np.where(tapa.any(axis=1))[0]:
    xs = np.where(tapa[y] > 0)[0]; borde = xs.max() + 1
    for x in xs:
        r[y, x] = m[y, min(m.shape[1]-1, borde + (borde - x))]
suave = cv2.GaussianBlur(r, (0, 0), 1.4)
r[tapa > 0] = suave[tapa > 0]
recorte(r, contorno, "ing-mamey", 340)

# chicles: la bolita amarilla se ve completa; los demás colores salen de ella
c = foto("chicle")
yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]
alfa = (np.clip(30.2 - np.hypot(xx - 590.3, yy - 927.5), 0, 1.4) / 1.4 * 255).astype(np.uint8)
for i, tono in enumerate((26, 176, 96, 45), 1):
    hsv = cv2.cvtColor(c, cv2.COLOR_RGB2HSV)
    hsv[..., 0] = tono
    guardar(f"ing-chicle-{i}", np.dstack([cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB), alfa]), 150)

# pistaches sueltos
p = np.array(Image.open(f"{F}/pistache_r.png").convert("RGBA"))
zona = p.copy(); zona[..., 3][mascara(p.shape, [(380,880),(640,860),(660,740),(880,740),(880,1045),(380,1045)], 0) < 128] = 0
n, et, st, _ = cv2.connectedComponentsWithStats((zona[..., 3] > 140).astype(np.uint8))
for i, k in enumerate(sorted(range(1, n), key=lambda k: -st[k, 4])[:3], 1):
    b = zona.copy(); b[..., 3][et != k] = 0
    guardar(f"ing-pistache-{i}", b, 180)

# crema: el remolino de la portada del catálogo, con su borde natural sobre la bola
q = foto("portada")[575:800, 140:440].copy()
hsv = cv2.cvtColor(q, cv2.COLOR_RGB2HSV)
crema = ((hsv[..., 1] < 95) & (hsv[..., 2] > 150)).astype(np.uint8)
crema = cv2.morphologyEx(crema, cv2.MORPH_CLOSE, np.ones((17, 17), np.uint8))
n, et, st, _ = cv2.connectedComponentsWithStats(crema)
crema = (et == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
cont, _ = cv2.findContours(crema, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
lleno = np.zeros_like(crema); cv2.drawContours(lleno, cont, -1, 1, -1)
chispitas = ((hsv[..., 1] > 110) & (lleno > 0)).astype(np.uint8)
chispitas = cv2.erode(lleno, np.ones((9, 9), np.uint8)) & cv2.dilate(chispitas, np.ones((5, 5), np.uint8))
q = cv2.inpaint(q, chispitas*255, 6, cv2.INPAINT_TELEA)
alfa = cv2.GaussianBlur((cv2.erode(lleno, np.ones((3, 3), np.uint8))*255).astype(np.uint8), (0, 0), .9)
guardar("crema", np.dstack([q, alfa]), 520)

# chispas reales que vuelan en la portada, giradas a horizontal
a = foto("portada").astype(np.float32)
fondo = cv2.medianBlur(a.astype(np.uint8), 31).astype(np.float32)
dif = (np.linalg.norm(a - fondo, axis=2) > 70).astype(np.uint8)
dif[560:, :] = 0; dif[:420, 640:1800] = 0
dif = cv2.morphologyEx(dif, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, et, st, cen = cv2.connectedComponentsWithStats(dif)
sueltas = []
for k in range(1, n):
    x, y, w, h, area = st[k]
    if not 90 < area < 420: continue
    ys, xs = np.where(et == k)
    vals, vecs = np.linalg.eigh(np.cov(np.vstack([xs, ys])))
    if vals[1] / max(vals[0], .1) < 4: continue
    sueltas.append((area, k, np.degrees(np.arctan2(vecs[1, 1], vecs[0, 1]))))
vistos = []
for area, k, ang in sorted(sueltas, reverse=True):
    x, y, w, h, _ = st[k]
    col = a[et == k].mean(axis=0)
    if sum(np.linalg.norm(col - v) < 28 for v in vistos) >= 2: continue
    vistos.append(col)
    pad = 4
    rgb = a[y-pad:y+h+pad, x-pad:x+w+pad].astype(np.uint8)
    al = cv2.GaussianBlur(((et[y-pad:y+h+pad, x-pad:x+w+pad] == k)*255).astype(np.uint8), (0, 0), .7)
    im = Image.fromarray(np.dstack([rgb, al])).rotate(ang, expand=True, resample=Image.BICUBIC)
    guardar(f"chispa-{len(vistos)-1}", np.array(im))
    if len(vistos) == 12: break
print("chispas", len(vistos))

# galleta: trozo entero que está al pie de la foto de galleta con crema
g = foto("galleta")
ses_caja = g[780:980, 560:830]
from rembg import remove, new_session
r = np.array(remove(Image.fromarray(ses_caja), session=new_session("isnet-general-use")))
r[..., 3][r[..., 3] < 160] = 0
n, et, st, _ = cv2.connectedComponentsWithStats((r[..., 3] > 0).astype(np.uint8))
r[..., 3][et != 1 + np.argmax(st[1:, 4])] = 0
guardar("galleta", r, 260)

json.dump(man, open(f"{salida}/capas.json", "w"))
noms = ["ing-mamey","ing-mango","ing-zarzamora-1","ing-zarzamora-2","ing-pistache-1","ing-pistache-2","ing-pistache-3","ing-chicle-1","ing-chicle-2","ing-chicle-3","crema","galleta"] + [f"chispa-{i}" for i in range(len(vistos))]
T = 260
hoja = Image.new("RGB", (T*6, T*((len(noms)+5)//6)), "#8cc")
for k, nom in enumerate(noms):
    im = Image.open(f"{salida}/{nom}.webp").convert("RGBA")
    esc = min((T-20)/im.width, (T-30)/im.height, 1 if not nom.startswith("chispa") else 5)
    if nom.startswith("chispa"): esc = 4
    im = im.resize((int(im.width*esc), int(im.height*esc)), Image.LANCZOS)
    hoja.paste(im, ((k%6)*T+10, (k//6)*T+24), im); ImageDraw.Draw(hoja).text(((k%6)*T+8, (k//6)*T+6), nom, fill="black")
hoja.save(f"{F}/../capas2.png")
