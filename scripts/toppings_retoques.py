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
# mamey: el vaso tapa su orilla izquierda; se completa girando 180° la mitad que sí se ve
m = foto("mamey")
cx, cy = 500 + 385/2, 340 + 492/2
giro = cv2.warpAffine(m, cv2.getRotationMatrix2D((cx, cy), 180, 1), (m.shape[1], m.shape[0]))
derecha = [(330,84),(418,96),(448,90),(515,115),(545,140),(600,175),(645,240),(668,290),(695,360),(702,440),(696,520),(668,600),(625,680),(575,745),(505,815),(420,865),(340,892)]
# la orilla izquierda es la derecha girada, un poco metida
izquierda = [(385 + (385 - x)*.94, 492 + (492 - y)*.96) for x, y in derecha[1:-1] if y not in (90, 140)]
contorno = Z(500, 340, 2, derecha + izquierda)
vaso = Z(500, 340, 2, [(0,0),(130,0),(150,190),(175,235),(180,305),(225,325),(205,390),(170,520),(120,700),(70,830),(0,960)])
tapa = mascara(m.shape, vaso, 0)
tapa = cv2.GaussianBlur(cv2.dilate(tapa, np.ones((5, 5), np.uint8)), (0, 0), 3).astype(np.float32)[..., None]/255
r = (m*(1-tapa) + giro*tapa).astype(np.uint8)
recorte(r, contorno, "ing-mamey", 340)

# crema: el remolino de merengue de la foto de pay de limón, sin el tostado
q = foto("pay")
pts = Z(150, 50, 2, [(200,560),(215,500),(250,480),(240,440),(270,400),(330,375),(385,355),(395,300),(440,260),(500,220),(560,190),(585,160),(615,147),(645,160),(640,175),(615,178),(614,200),(650,240),(700,285),(745,305),(790,325),(830,365),(855,420),(880,440),(930,490),(955,540),(950,600),(940,620),(962,640),(955,690),(930,718),(890,720),(860,745),(800,752),(750,730),(720,700),(700,712),(650,700),(600,665),(560,655),(520,662),(470,665),(420,672),(360,665),(320,650),(300,660),(250,650),(215,612)])
alfa = mascara(q.shape, pts, .9)
gris = cv2.cvtColor(q, cv2.COLOR_RGB2GRAY).astype(np.float32)
tostado = ((cv2.cvtColor(q, cv2.COLOR_RGB2HSV)[..., 1] > 75) & (alfa > 0)).astype(np.uint8)*255
liso = cv2.inpaint(gris.astype(np.uint8), cv2.dilate(tostado, np.ones((3, 3), np.uint8)), 7, cv2.INPAINT_TELEA).astype(np.float32)
luz = 0.7*liso + 0.3*gris
luz = np.clip(255 - (255 - luz)*0.62, 0, 253)
crema = np.clip(np.dstack([luz*1.005, luz*0.98, luz*0.945]), 0, 255).astype(np.uint8)
guardar("crema", np.dstack([crema, alfa]), 480)

json.dump(man, open(f"{salida}/capas.json", "w"))
h = Image.new("RGB", (800, 320), "#8cc")
for k, nom in enumerate(["ing-mamey", "crema"]):
    im = Image.open(f"{salida}/{nom}.webp").convert("RGBA"); im.thumbnail((390, 310), Image.LANCZOS); h.paste(im, (k*400+5, 5), im)
h.save(f"{F}/../capas3.png")
