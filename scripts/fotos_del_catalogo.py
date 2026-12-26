import sys, io, pymupdf
from PIL import Image
from rembg import remove, new_session
doc = pymupdf.open(sys.argv[1]); out = sys.argv[2]
def img(xref):
    pix = pymupdf.Pixmap(doc, xref)
    if pix.n > 3: pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    return Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
def fotos(n):
    p = doc[n-1]
    xs = [(p.get_image_rects(x[0])[0].x0, p.get_image_rects(x[0])[0].y0, x[0]) for x in p.get_images(full=True)]
    return [img(x) for _,_,x in sorted(xs, key=lambda t:(round(t[1]), t[0]))]
ids = ["mamey","mango","zarzamora","fresa","limon","coco","cajeta","chocolate","horchata","elote","cafe","mazapan",
       "vainilla","pistache","galleta","queso","nuez","menta","chicle","algodon","pastel","pay","maracuya","yogur"]
todas = [f for n in range(3,11) for f in fotos(n)]
for i, f in zip(ids, todas): f.save(f"{out}/{i}.png")
for i, f in zip(["peinado","norteno","verbena","siesta"], fotos(11)): f.save(f"{out}/{i}.png")
fotos(1)[0].save(f"{out}/portada.png")
ses = new_session("isnet-general-use")
vitrina = ["mamey","mango","zarzamora","fresa","limon","cajeta","chocolate","horchata","vainilla","pistache","chicle","algodon"]
for i in vitrina + ["galleta","peinado","norteno","verbena","siesta","portada"]:
    remove(Image.open(f"{out}/{i}.png"), session=ses).save(f"{out}/{i}_r.png"); print(i, flush=True)
