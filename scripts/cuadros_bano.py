"""Saca los cuadros del baño desde fuente/bano.mp4: fondo plano exacto y sin nada a los lados del helado."""
import json, subprocess, tempfile, shutil
from pathlib import Path
import numpy as np
from PIL import Image

raiz = Path(__file__).resolve().parents[1]
destino = raiz / "public" / "secuencias" / "bano"
shutil.rmtree(destino, ignore_errors=True); destino.mkdir(parents=True)
FONDO = np.array([255, 184, 28], np.float32)
N = 88
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(raiz / "fuente" / "bano.mp4"), f"{tmp}/%03d.png"], check=True)
    todos = sorted(Path(tmp).glob("*.png"))[:130]  # el final del video suelta confeti: se descarta
    for i in range(N):
        a = np.array(Image.open(todos[round(i * (len(todos) - 1) / (N - 1))]).convert("RGB"), np.float32)
        h, w, _ = a.shape
        # el color de fondo real de este cuadro, medido lejos del helado
        real = np.median(a[int(h*.45):int(h*.55), int(w*.30):int(w*.35)].reshape(-1, 3), axis=0)
        a = a[int(h*.12):, int(w*.32):int(w*.68)]
        dif = np.linalg.norm(a - real, axis=2)
        t = np.clip((dif - 10) / 22, 0, 1)[..., None]
        a = FONDO * (1 - t) + np.clip(a + (FONDO - real), 0, 255) * t
        # fuera de la franja del helado no debe haber nada
        x = np.abs(np.linspace(-1, 1, a.shape[1]))
        lado = np.clip((x - .62) / .1, 0, 1)[None, :, None]
        a = a * (1 - lado) + FONDO * lado
        im = Image.fromarray(a.astype(np.uint8))
        im.save(destino / f"{i+1:03d}.webp", quality=80, method=4)
(destino / "manifiesto.json").write_text(json.dumps({"cuadros": N, "ancho": im.width, "alto": im.height}))
print(N, "cuadros", im.size, round(sum(f.stat().st_size for f in destino.glob("*.webp")) / 1e6, 2), "MB")
