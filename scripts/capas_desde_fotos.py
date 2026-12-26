import sys, json, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
F, P = sys.argv[1], sys.argv[2]
salida = f"{P}/public/capas"; man = {}
carga = lambda n: np.array(Image.open(f"{F}/{n}_r.png").convert("RGBA"))

def guardar(nombre, a, ancho):
    a = a.copy(); a[..., 3][a[..., 3] < 30] = 0
    im = Image.fromarray(a); im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 60 else 0).getbbox())
    h = round(im.height * ancho / im.width)
    im = im.resize((ancho, h), Image.LANCZOS)
    if ancho > im.width * 1: pass
    im.save(f"{salida}/{nombre}.webp", quality=86, method=6); man[nombre] = {"w": ancho, "h": h}

def poligono(a, pts, suave=1.5):
    m = Image.new("L", (a.shape[1], a.shape[0]), 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    m = np.array(m.filter(ImageFilter.GaussianBlur(suave))) / 255
    b = a.copy(); b[..., 3] = (b[..., 3] * m).astype(np.uint8); return b

def grande(a):  # conserva solo la pieza principal
    n, et, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 60).astype(np.uint8))
    k = 1 + np.argmax(st[1:, 4]); a[..., 3][(et != k) & (a[..., 3] > 0)] = 0; return a

# bola: todo lo que queda sobre el borde del vasito (curva) con ondas
BOLAS = {"mamey":(146,578,488,545),"mango":(140,600,482,512),"zarzamora":(104,722,505,575),"fresa":(156,668,532,604),
 "limon":(256,716,568,632),"cajeta":(146,672,598,655),"chocolate":(156,704,562,606),"horchata":(232,660,558,606),
 "vainilla":(184,656,522,580),"pistache":(180,672,500,560),"chicle":(196,682,510,576),"algodon":(180,712,515,584)}
for n, (x0, x1, lado, medio) in BOLAS.items():
    a = carga(n); pts = [(x0, 0), (x1, 0)]
    for i in range(60, -1, -1):
        t = i / 60; u = 2*t - 1
        y = lado + (medio - lado) * max(0, 1 - u*u) ** .5 + 7*np.sin(t*31) + 4*np.sin(t*67)
        pts.append((x0 + (x1 - x0)*t, y))
    guardar(f"bola-{n}", grande(poligono(a, pts)), 560)

def tapar(a, mascara, r=5):  # rellena gotas o chispas con lo que las rodea
    m = cv2.dilate(mascara.astype(np.uint8)*255, np.ones((5, 5), np.uint8))
    a[..., :3] = cv2.inpaint(a[..., :3], m, r, cv2.INPAINT_TELEA); return a

# vasito de barquillo
a = carga("vainilla")
pts = [(150, 1100), (150, 535)] + [(165 + 520*i/40, 535 + 62*max(0, 1-(2*i/40-1)**2)**.5) for i in range(41)] + [(700, 535), (700, 866), (150, 866)]
hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV)
zona = np.zeros(a.shape[:2], bool); zona[520:760, 390:520] = True
a = tapar(a, zona & (hsv[..., 1] < 130) & (hsv[..., 2] > 140))
guardar("vasito", grande(poligono(a, pts)), 540)

# vaso de cartón
guardar("vaso", grande(poligono(carga("verbena"), [(190, 583), (300, 590), (430, 590), (535, 578), (540, 840), (190, 840)])), 420)

# cono: el de la siesta, con la punta completada (en la foto la tapa el soporte)
a = carga("siesta")
hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV)
zona = np.zeros(a.shape[:2], bool); zona[440:540, 260:460] = True
a = tapar(a, zona & (hsv[..., 1] < 90) & (hsv[..., 2] > 160))
arriba, corte, fin = 470, 672, 850
c = poligono(a, [(200, arriba), (360, arriba + 14), (520, arriba), (520, corte), (200, corte)], 1)
def extremos(fila):
    xs = np.where(a[fila, :, 3] > 128)[0]; xs = xs[(xs > 250) & (xs < 470)]; return xs.min(), xs.max()
i0, d0 = extremos(560); i1, d1 = extremos(655)
tira = a[corte-70:corte].copy()
for y in range(corte, fin):
    t = (y - 560) / 95
    iz = i0 + (i1 - i0)*t; de = d0 + (d1 - d0)*t
    if de - iz < 6: break
    k = (y - corte) % 140; k = k if k < 70 else 139 - k
    fy = corte - 1 - k
    xi, xd = extremos(min(fy, 660))
    fila = a[fy, xi:xd+1].reshape(1, -1, 4)
    w = int(de - iz)
    c[y, int(iz):int(iz)+w] = cv2.resize(fila, (w, 1), interpolation=cv2.INTER_AREA)[0]
    c[y, int(iz):int(iz)+w, 3] = 255
c = grande(c)
im = Image.fromarray(c); im = im.crop(im.getchannel("A").getbbox())
im = im.resize((im.width*2, im.height*2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 70, 2))
guardar("cono", np.array(im), im.width)

# toppings
a = carga("peinado")
r = poligono(a, [(235, 40), (480, 40), (480, 205), (430, 222), (350, 232), (285, 222), (240, 205)])
hsv = cv2.cvtColor(r[..., :3], cv2.COLOR_RGB2HSV)
r = tapar(r, (hsv[..., 1] > 70) & (r[..., 3] > 0), 4)
r[..., 3] = cv2.erode(r[..., 3], np.ones((7, 7), np.uint8))
guardar("crema", grande(r), 420)
a = carga("verbena")
m = Image.new("L", (a.shape[1], a.shape[0]), 0); d = ImageDraw.Draw(m)
d.ellipse((312, 146, 414, 214), fill=255); d.polygon([(340, 30), (500, 30), (500, 70), (395, 160), (360, 160)], fill=255)
b = a.copy(); b[..., 3] = (b[..., 3] * (np.array(m.filter(ImageFilter.GaussianBlur(1)))/255)).astype(np.uint8)
guardar("cereza", grande(b), 220)
a = carga("siesta")
r = poligono(a, [(262, 45), (470, 45), (470, 185), (262, 185)])
hsv = cv2.cvtColor(r[..., :3], cv2.COLOR_RGB2HSV)
r[..., 3][(hsv[..., 2] < 185) & ((hsv[..., 0] < 25) | (hsv[..., 0] > 165))] = 0
guardar("malvaviscos", grande(r), 300)
guardar("palanqueta", grande(poligono(carga("norteno"), [(330, 88), (504, 128), (462, 296), (380, 300), (296, 270)])), 260)
a = poligono(carga("galleta"), [(150, 800), (320, 800), (320, 965), (150, 965)])
a[..., 3][a[..., 3] < 170] = 0
guardar("galleta", grande(a), 240)

# ingredientes que salen disparados en la vitrina
ING = {"mamey":[(592,380),(870,370),(870,800),(545,800),(548,720),(590,560)], "mango":[(470,790),(560,640),(720,615),(890,780),(880,975),(455,965)],
 "zarzamora":[(465,815),(590,700),(770,685),(875,880),(830,975),(590,1000),(465,950)], "pistache":[(380,905),(600,870),(660,745),(850,745),(860,1045),(380,1045)],
 "chicle":[(500,860),(680,855),(690,975),(500,975)]}
for n, pts in ING.items():
    a = poligono(carga(n), pts); a[..., 3][a[..., 3] < 110] = 0
    if n in ("zarzamora", "chicle"):
        hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV)
        a[..., 3][(hsv[..., 0] >= 7) & (hsv[..., 0] < 22) & (hsv[..., 1] > 90)] = 0
        a[..., 3] = cv2.morphologyEx(a[..., 3], cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    guardar(f"ing-{n}", a, 320)

json.dump(man, open(f"{salida}/capas.json", "w"))

# fotos para la cuadrícula y los de la casa
ids = ["mamey","mango","zarzamora","fresa","limon","coco","cajeta","chocolate","horchata","elote","cafe","mazapan",
       "vainilla","pistache","galleta","queso","nuez","menta","chicle","algodon","pastel","pay","maracuya","yogur","peinado","norteno","verbena","siesta"]
for i in ([] if "--solo-capas" in sys.argv else ids):
    im = Image.open(f"{F}/{i}.png").convert("RGB"); w = 560 if im.width > 560 else im.width
    im.resize((w, round(im.height*w/im.width)), Image.LANCZOS).save(f"{P}/public/sabores/{i}.webp", quality=78, method=6)

# hoja de control
noms = list(man); T = 240
hoja = Image.new("RGB", (T*7, T*((len(noms)+6)//7)), "#3a7")
for k, n in enumerate(noms):
    im = Image.open(f"{salida}/{n}.webp").convert("RGBA"); im.thumbnail((T-20, T-30))
    hoja.paste(im, ((k % 7)*T + 10, (k//7)*T + 24), im); ImageDraw.Draw(hoja).text(((k%7)*T+8, (k//7)*T+6), n, fill="black")
hoja.save(f"{F}/../capas.png")
