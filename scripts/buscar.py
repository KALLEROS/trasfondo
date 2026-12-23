"""Ayudas de investigación para escribir la edición.

  py scripts/buscar.py noticias "consulta" ["otra consulta" ...]   notas recientes con enlace directo
  py scripts/buscar.py leer URL [URL ...]                          título, fecha, foto y texto de cada nota

Solo muestra lo que publican los medios, para verificar. Nada se guarda ni se publica.
"""
import html
import re
import sys
import urllib.parse
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor

from titulares import bajar, limpiar


def noticias(consulta):
    ingles = consulta.startswith("en:")
    consulta = consulta.removeprefix("en:")
    q = urllib.parse.quote_plus(consulta)
    idioma = "setlang=en-US&cc=US" if ingles else "setlang=es-MX&cc=MX"
    try:
        raiz = ET.fromstring(bajar(f"https://www.bing.com/news/search?q={q}&format=rss&qft=sortbydate%3d%221%22&{idioma}", 15))
    except Exception as e:
        return f"\n## {consulta}\n  falla: {e}"
    filas = []
    for it in raiz.findall(".//item")[:9]:
        enlace = it.findtext("link") or ""
        real = urllib.parse.parse_qs(urllib.parse.urlparse(enlace).query).get("url", [enlace])[0]
        filas.append(f"  {(it.findtext('pubDate') or '')[5:22]} | {limpiar(it.findtext('title'))[:110]}\n    {real}")
    return f"\n## {consulta}\n" + ("\n".join(filas) or "  sin resultados")


def meta(t, nombre):
    for etiqueta in re.findall(r"<meta[^>]+>", t):
        if re.search(rf"(?:property|name|itemprop)=[\"']{re.escape(nombre)}[\"']", etiqueta):
            m = re.search(r"content=\"([^\"]*)\"|content='([^']*)'", etiqueta)
            if m:
                return html.unescape(m.group(1) or m.group(2) or "")
    return ""


def leer(url, tope=12000):
    try:
        t = bajar(url, 15).decode("utf-8", "replace")
    except Exception as e:
        return f"\n## {url}\n  no abrió: {e}"
    fecha = meta(t, "article:published_time") or "".join(re.findall(r'"datePublished"\s*:\s*"([^"]+)"', t)[:1])
    cuerpo = re.sub(r"(?s)<(script|style|nav|footer|header|aside).*?</\1>", " ", t)
    parrafos = [limpiar(p) for p in re.findall(r"(?s)<p[ >].*?</p>", cuerpo)]
    texto = "\n  ".join(p for p in parrafos if len(p) > 60)
    aviso = f"\n  [RECORTADA: faltan {len(texto) - tope} letras]" if len(texto) > tope else ""
    return f"\n## {url}\n  TÍTULO: {meta(t, 'og:title')}\n  FECHA: {fecha}\n  FOTO: {meta(t, 'og:image')}\n  {texto[:tope]}{aviso}"


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 3 or sys.argv[1] not in ("noticias", "leer"):
        sys.exit(__doc__)
    with ThreadPoolExecutor(8) as pool:
        for bloque in pool.map(noticias if sys.argv[1] == "noticias" else leer, sys.argv[2:]):
            print(bloque)
