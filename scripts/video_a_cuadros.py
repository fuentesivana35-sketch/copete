"""Convierte un video en secuencia WebP: 120 cuadros horizontales y 60 verticales.
Uso: python scripts/video_a_cuadros.py NOMBRE video.mp4 [video_vertical.mp4] [--temporal]
Sin video vertical, recorta el centro del horizontal a 9:16."""
import sys, json, shutil, subprocess
from pathlib import Path

args = [a for a in sys.argv[1:] if a != "--temporal"]
nombre, horizontal = args[0], args[1]
vertical = args[2] if len(args) > 2 else None
base = Path(__file__).resolve().parents[1] / "public" / "secuencias" / nombre

def duracion(v):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",v]))

def sacar(video, carpeta, n, w, h):
    destino = base / carpeta
    shutil.rmtree(destino, ignore_errors=True); destino.mkdir(parents=True)
    filtro = f"fps={n/duracion(video):.6f},scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}"
    subprocess.run(["ffmpeg","-loglevel","error","-i",video,"-vf",filtro,"-frames:v",str(n),
                    "-c:v","libwebp","-quality","72",str(destino/"%03d.webp")], check=True)
    total = len(list(destino.glob("*.webp")))
    peso = sum(f.stat().st_size for f in destino.glob("*.webp")) / 1e6
    print(f"{carpeta}: {total} cuadros, {peso:.1f} MB")
    return {"carpeta": carpeta, "cuadros": total, "ancho": w, "alto": h}

manifiesto = {"temporal": "--temporal" in sys.argv,
              "h": sacar(horizontal, "h", 120, 1600, 900),
              "v": sacar(vertical or horizontal, "v", 60, 720, 1280)}
(base / "manifiesto.json").write_text(json.dumps(manifiesto, indent=1))
