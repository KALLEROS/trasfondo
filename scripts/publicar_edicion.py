"""Revisa la edición de .ediciones/, la archiva y la sube a la rama claude/ediciones.

Uso, desde la carpeta del proyecto:  py scripts/publicar_edicion.py
Si la edición no pasa la revisión, no sube nada.
"""
import json
import shutil
import sys
from datetime import datetime

from preparar_edicion import RAMA, TALLER, git
from validar_edicion import problemas_de


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ruta = TALLER / "data" / "edicion.json"
    datos = json.loads(ruta.read_text(encoding="utf-8"))
    problemas = problemas_de(datos)
    if problemas:
        sys.exit("La edición NO pasa; no se subió nada:\n - " + "\n - ".join(problemas))
    sello = datetime.fromisoformat(datos["edicion"])
    copia = TALLER / "data" / "archivo" / f"{sello:%Y-%m-%d-%H}.json"
    copia.parent.mkdir(exist_ok=True)
    shutil.copy(ruta, copia)
    git("add", "data/edicion.json", "data/archivo", donde=TALLER)
    if git("diff", "--cached", "--quiet", donde=TALLER, exigir=False):
        print("Sin cambios nuevos en la edición.")
    else:
        git("commit", "-m", f"Edición {sello:%Y-%m-%d %H:00}", donde=TALLER)
    git("push", "origin", f"HEAD:{RAMA}", donde=TALLER)
    print(f"Edición {sello:%Y-%m-%d %H:00} subida con {len(datos['noticias'])} noticias. La app se publica en unos minutos.")


if __name__ == "__main__":
    main()
