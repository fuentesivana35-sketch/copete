import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
F, P = sys.argv[1], sys.argv[2]
salida = f"{P}/public/capas"; man = json.load(open(f"{salida}/capas.json"))
rgb = Image.open(f"{F}/pistache.png").convert("RGB")
piezas = [  # coordenadas sobre la ampliación x2 de la zona (340,640)
  [(421,358),(440,318),(480,278),(530,245),(590,224),(640,220),(680,232),(708,262),(728,300),(733,345),(715,385),(688,425),(650,455),(600,472),(540,474),(490,462),(458,440),(440,420),(435,395),(442,370)],
  [(668,452),(690,410),(725,378),(770,345),(825,320),(875,315),(915,328),(950,362),(970,400),(978,445),(968,490),(940,528),(900,552),(845,567),(790,568),(748,560),(722,548),(690,546),(696,528),(680,505),(678,480),(690,462)],
  [(246,568),(248,535),(268,500),(300,470),(345,448),(385,440),(440,446),(478,460),(490,480),(485,510),(462,540),(420,570),(370,590),(320,598),(280,595),(255,588)],
  [(350,692),(356,660),(375,628),(415,598),(465,570),(505,564),(540,580),(572,608),(582,635),(570,662),(540,692),(490,718),(440,730),(395,730),(362,720)],
  [(550,545),(565,530),(600,518),(645,522),(700,545),(740,575),(770,615),(784,655),(770,665),(740,668),(715,684),(690,680),(640,662),(600,630),(570,595),(555,570)],
]
for i, pts in enumerate(piezas, 1):
    m = Image.new("L", (rgb.width*4, rgb.height*4), 0)
    ImageDraw.Draw(m).polygon([((340+x/2)*4, (640+y/2)*4) for x, y in pts], fill=255)
    im = rgb.copy().convert("RGBA"); im.putalpha(m.resize(rgb.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8)))
    im = im.crop(im.getchannel("A").getbbox()); im = im.resize((im.width*2, im.height*2), Image.LANCZOS)
    im.save(f"{salida}/ing-pistache-{i}.webp", quality=92, method=6); man[f"ing-pistache-{i}"] = {"w": im.width, "h": im.height}
json.dump(man, open(f"{salida}/capas.json", "w"))
h = Image.new("RGB", (1500, 300), "#F2542D")
for i in range(5):
    im = Image.open(f"{salida}/ing-pistache-{i+1}.webp"); im.thumbnail((290, 290)); h.paste(im, (i*300+5, 5), im)
h.save(f"{F}/../pist.png")
