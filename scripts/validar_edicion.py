"""Revisa que data/edicion.json esté completa y bien formada antes de publicarla.

Uso:  python3 scripts/validar_edicion.py [ruta]      (por omisión data/edicion.json)
Sale con código 1 y una lista de problemas si algo no cumple. El agente de la
fase 3 no debe subir una edición que no pase esta revisión.

Revisa la forma, no la verdad: que cada noticia tenga fuentes reales y
coincidentes es trabajo del agente (ver agente/EDICION.md).
"""

import json
import re
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

SECCIONES = {"geo", "ia", "cie", "mx", "sv", "eco", "eps", "cine", "vj"}
ESTADOS = {"confirmado", "desarrollo", "disputado", "falso"}
MIN_NOTAS, MAX_NOTAS = 8, 20
URL_IA = re.compile(r"(midjourney|dall-?e|openai\.com/.*image|stablediffusion|leonardo\.ai|ideogram|firefly)", re.I)


def problemas_de(d):
    p = []
    def falta(cond, msg):
        if not cond:
            p.append(msg)

    try:
        ed = datetime.fromisoformat(d.get("edicion", ""))
        falta(ed.utcoffset() is not None, "edicion: falta la zona horaria (usa -06:00)")
    except (TypeError, ValueError):
        p.append("edicion: no es una fecha ISO, por ejemplo 2026-12-19T07:00:00-06:00")
    falta(isinstance(d.get("nota"), str) and len(d["nota"]) > 20, "nota: falta una nota de la edición")
    falta(set(d.get("secciones", {})) == SECCIONES, "secciones: deben ser exactamente " + ", ".join(sorted(SECCIONES)))
    usd = next((i for i in d.get("indicadores", []) if i.get("id") == "usd"), None)
    falta(usd and re.fullmatch(r"\d{2}\.\d{2}", str(usd.get("valor", ""))) and usd.get("fuente") and usd.get("fecha"),
          "indicadores: falta el dólar (id usd) con valor tipo 19.87, fecha y fuente")

    notas = d.get("noticias", [])
    falta(MIN_NOTAS <= len(notas) <= MAX_NOTAS, f"noticias: debe haber entre {MIN_NOTAS} y {MAX_NOTAS} (hay {len(notas)})")
    ids, titulos = set(), set()
    for i, n in enumerate(notas):
        q = f"noticia {i + 1} ({n.get('id', 'sin id')})"
        nid = n.get("id", "")
        falta(re.fullmatch(r"(geo|ia|cie|mx|sv|eco|eps|cine|vj)-\d{3}", nid or ""), f"{q}: id debe ser sección-número, como geo-208")
        falta(nid not in ids, f"{q}: id repetido")
        ids.add(nid)
        falta(n.get("seccion") in SECCIONES, f"{q}: sección desconocida")
        falta(nid.split("-")[0] == n.get("seccion"), f"{q}: el id no empieza con su sección")
        for campo, minimo in (("titulo", 20), ("resumen", 60), ("lugar", 3)):
            falta(isinstance(n.get(campo), str) and len(n[campo].strip()) >= minimo, f"{q}: falta {campo} o es muy corto")
        falta(len(n.get("titulo", "")) <= 90, f"{q}: título de más de 90 caracteres (córtalo)")
        falta(len(n.get("resumen", "")) <= 260, f"{q}: resumen de más de 260 caracteres")
        t = n.get("titulo", "").strip().lower()
        falta(t not in titulos, f"{q}: título repetido")
        titulos.add(t)
        falta(n.get("estado") in ESTADOS, f"{q}: estado debe ser uno de {', '.join(sorted(ESTADOS))}")
        if n.get("estado") in ("disputado", "falso"):
            falta(n.get("ojo"), f"{q}: una noticia {n.get('estado')} debe explicar el porqué en 'ojo'")
        falta(re.fullmatch(r"\d{4}-\d{2}-\d{2}", n.get("fecha", "")), f"{q}: fecha debe ser AAAA-MM-DD")
        falta(isinstance(n.get("lat"), (int, float)) and -90 <= n["lat"] <= 90, f"{q}: lat fuera de rango")
        falta(isinstance(n.get("lon"), (int, float)) and -180 <= n["lon"] <= 180, f"{q}: lon fuera de rango")

        foto = n.get("foto")
        if foto is not None:
            falta(isinstance(foto, dict) and str(foto.get("url", "")).startswith("https://") and foto.get("credito"),
                  f"{q}: foto debe tener url https y crédito, o ser null")
            falta(not URL_IA.search(str((foto or {}).get("url", ""))), f"{q}: la foto parece generada con IA; usa la de la fuente o null")
        if n.get("cifra") is not None:
            c = n["cifra"]
            falta(isinstance(c, dict) and c.get("valor") and c.get("unidad"), f"{q}: cifra debe tener valor y unidad")

        tf = n.get("trasfondo") or {}
        falta(len(tf.get("como", "")) >= 80, f"{q}: trasfondo.como falta o es muy corto")
        falta(len(tf.get("implica", "")) >= 60, f"{q}: trasfondo.implica falta o es muy corto")
        puntos = tf.get("puntos") or []
        falta(len(puntos) >= 2 and all(x.get("quien") and x.get("dice") for x in puntos), f"{q}: trasfondo.puntos necesita al menos 2 puntos de vista con quien y dice")

        fuentes = n.get("fuentes") or []
        falta(all(str(f.get("url", "")).startswith("http") and f.get("nombre") for f in fuentes), f"{q}: cada fuente necesita nombre y url")
        dominios = {urlparse(f.get("url", "")).netloc.removeprefix("www.") for f in fuentes}
        if n.get("estado") == "confirmado":
            falta(len(dominios) >= 2, f"{q}: 'confirmado' necesita al menos 2 fuentes de medios distintos")
        else:
            falta(len(dominios) >= 1, f"{q}: necesita al menos 1 fuente")
    falta(len({n.get("seccion") for n in notas}) >= 6, "noticias: cubre al menos 6 secciones distintas")
    return p


def main():
    ruta = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "data" / "edicion.json")
    try:
        datos = json.loads(ruta.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        print(f"No se pudo leer {ruta}: {e}")
        sys.exit(1)
    p = problemas_de(datos)
    if p:
        print(f"La edición NO pasa ({len(p)} problemas):")
        for x in p:
            print(" -", x)
        sys.exit(1)
    print(f"La edición pasa: {len(datos['noticias'])} noticias, {len({n['seccion'] for n in datos['noticias']})} secciones.")


if __name__ == "__main__":
    main()
