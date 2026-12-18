"""Trasfondo, fase 2: junta titulares, sismos y el dólar en data/vivo.json.

Corre solo cada 30 minutos en GitHub (ver .github/workflows/vivo.yml).
Para probarlo en tu computadora:  py scripts/titulares.py

Solo usa la biblioteca estándar de Python: no hay nada que instalar.
Los titulares se guardan tal como los publica cada fuente. Este script no
verifica nada ni escribe trasfondo: eso le toca al agente de la fase 3.
"""

import gzip
import html
import json
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "data" / "vivo.json"
CDMX = timezone(timedelta(hours=-6))
AHORA = datetime.now(timezone.utc)
VENTANA = timedelta(hours=48)       # titulares más viejos que esto no entran
POR_SECCION = 14                   # máximo de titulares por sección
POR_FUENTE = 4                     # para que una sola fuente no llene la sección
AGENTE = "Mozilla/5.0 (compatible; Trasfondo/1.0; lector personal de noticias)"


def google(consulta):
    """Búsqueda de Google Noticias en español de México (uso personal, no comercial)."""
    q = urllib.parse.quote_plus(f"{consulta} when:2d")
    return f"https://news.google.com/rss/search?q={q}&hl=es-419&gl=MX&ceid=MX:es-419"


# (sección, nombre de la fuente o None si viene en el titular, idioma, URL)
FUENTES = [
    ("geo", "BBC Mundo", "es", "https://feeds.bbci.co.uk/mundo/rss.xml"),
    ("geo", "DW", "es", "https://rss.dw.com/rdf/rss-sp-top"),
    ("geo", "France 24", "es", "https://www.france24.com/es/rss"),
    ("geo", "Euronews", "es", "https://es.euronews.com/rss"),
    ("geo", "RFI", "es", "https://www.rfi.fr/es/rss"),
    ("geo", None, "es", google("Irán OR \"Corea del Norte\" OR Ucrania OR Gaza OR sismo")),
    ("ia", "Xataka", "es", "https://www.xataka.com/feedburner.xml"),
    ("ia", "Hipertextual", "es", "https://hipertextual.com/feed"),
    ("ia", "Genbeta", "es", "https://www.genbeta.com/feedburner.xml"),
    ("ia", None, "es", google("Nvidia OR \"Jensen Huang\" OR Zuckerberg OR \"Meta AI\" OR OpenAI OR Anthropic")),
    ("cie", None, "es", "https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=es-419&gl=MX&ceid=MX:es-419"),
    ("cie", "Retraction Watch", "en", "https://retractionwatch.com/feed/"),
    ("cie", "Nature", "en", "https://www.nature.com/nature.rss"),
    ("mx", "Aristegui Noticias", "es", "https://aristeguinoticias.com/feed/"),
    ("mx", "La Jornada", "es", "https://www.jornada.com.mx/rss/politica.xml"),
    ("mx", None, "es", google("Senado OR \"Cámara de Diputados\" aprueba OR reforma OR iniciativa")),
    ("sv", "El Diario de Hoy", "es", "https://www.elsalvador.com/feed/"),
    ("sv", None, "es", google("\"El Salvador\" Bukele")),
    ("eco", "El Economista", "es", "https://www.eleconomista.com.mx/rss/ultimas-noticias"),
    ("eco", "El Financiero", "es", "https://www.elfinanciero.com.mx/arc/outboundfeeds/rss/?outputType=xml"),
    ("eco", "Expansión", "es", "https://expansion.mx/rss/economia"),
    ("eco", None, "es", google("BMV OR \"Wall Street\" OR bolsa OR Banxico OR peso")),
    ("eps", None, "es", google("Epstein")),
    ("vj", "3DJuegos", "es", "https://www.3djuegos.com/feedburner.xml"),
    ("vj", "Vandal", "es", "https://vandal.elespanol.com/xml.cgi"),
    ("vj", "VidaExtra", "es", "https://www.vidaextra.com/feedburner.xml"),
    ("cine", "Espinof", "es", "https://www.espinof.com/feedburner.xml"),
    ("cine", "SensaCine", "es", "https://www.sensacine.com.mx/rss/noticias.xml"),
]

NS = {
    "media": "http://search.yahoo.com/mrss/",
    "content": "http://purl.org/rss/1.0/modules/content/",
    "dc": "http://purl.org/dc/elements/1.1/",
    "atom": "http://www.w3.org/2005/Atom",
    "rss1": "http://purl.org/rss/1.0/",
    "geo": "http://www.w3.org/2003/01/geo/wgs84_pos#",
}


def bajar(url, segundos=20):
    pedido = urllib.request.Request(url, headers={"User-Agent": AGENTE, "Accept": "*/*"})
    with urllib.request.urlopen(pedido, timeout=segundos) as r:
        datos = r.read()
    # Algunas fuentes (Vandal) mandan el archivo comprimido aunque no se pida.
    return gzip.decompress(datos) if datos[:2] == b"\x1f\x8b" else datos


def texto(nodo, *rutas):
    for ruta in rutas:
        el = nodo.find(ruta, NS)
        if el is not None and (el.text or "").strip():
            return el.text.strip()
    return ""


def limpiar(t):
    t = html.unescape(re.sub(r"<[^>]+>", " ", t or ""))
    return re.sub(r"\s+", " ", t).strip()


def fecha(t):
    if not t:
        return None
    try:
        d = parsedate_to_datetime(t)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat(t.replace("Z", "+00:00"))
        except ValueError:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc)


def foto_de(item):
    for ruta in ("media:content", "media:thumbnail", "media:group/media:content"):
        for el in item.findall(ruta, NS):
            url = el.get("url", "")
            if url and el.get("medium", "image") == "image" and not url.endswith((".mp4", ".mp3")):
                return url
    enc = item.find("enclosure")
    if enc is not None and enc.get("type", "").startswith("image") and enc.get("url"):
        return enc.get("url")
    for ruta in ("content:encoded", "description"):
        cuerpo = texto(item, ruta)
        m = re.search(r"<img[^>]+src=[\"']([^\"']+)[\"']", cuerpo or "")
        if m and m.group(1).startswith("http"):
            return html.unescape(m.group(1))
    return None


def leer_fuente(fuente):
    seccion, nombre, idioma, url = fuente
    try:
        raiz = ET.fromstring(bajar(url))
    except Exception as e:  # una fuente caída no debe tumbar las demás
        return seccion, url, [], f"{type(e).__name__}: {e}"[:160]
    items = raiz.findall(".//item") or raiz.findall(".//rss1:item", NS) or raiz.findall(".//atom:entry", NS)
    salida = []
    for it in items[:40]:
        titulo = limpiar(texto(it, "title", "rss1:title", "atom:title"))
        enlace = texto(it, "link", "rss1:link") or (it.find("atom:link", NS).get("href") if it.find("atom:link", NS) is not None else "")
        cuando = fecha(texto(it, "pubDate", "dc:date", "atom:updated", "atom:published"))
        if not titulo or not enlace.startswith("http"):
            continue
        if cuando and AHORA - cuando > VENTANA:
            continue
        fuente_txt = nombre
        if nombre is None:  # Google Noticias: "Titular - Medio"
            src = it.find("source")
            fuente_txt = (src.text or "").strip() if src is not None else ""
            if " - " in titulo:
                titulo, _, cola = titulo.rpartition(" - ")
                fuente_txt = fuente_txt or cola.strip()
        salida.append({
            "seccion": seccion,
            "titulo": titulo,
            "enlace": enlace.strip(),
            "fuente": fuente_txt or "Google Noticias",
            "idioma": idioma,
            "fecha": cuando.isoformat(timespec="minutes") if cuando else None,
            "foto": foto_de(it),
        })
    return seccion, url, salida, None


def clave(titulo):
    t = re.sub(r"[^a-z0-9áéíóúñü ]", "", titulo.lower())
    return " ".join(t.split()[:9])


def armar_titulares():
    with ThreadPoolExecutor(max_workers=10) as pool:
        resultados = list(pool.map(leer_fuente, FUENTES))
    fallas = [{"fuente": u, "error": e} for _, u, _, e in resultados if e]
    todos = [t for _, _, lista, _ in resultados for t in lista]
    todos.sort(key=lambda t: t["fecha"] or "", reverse=True)
    vistos, por_fuente, por_seccion, finales = set(), {}, {}, []
    for t in todos:
        k = clave(t["titulo"])
        if k in vistos:
            continue
        sf = (t["seccion"], t["fuente"])
        if por_fuente.get(sf, 0) >= POR_FUENTE or por_seccion.get(t["seccion"], 0) >= POR_SECCION:
            continue
        vistos.add(k)
        por_fuente[sf] = por_fuente.get(sf, 0) + 1
        por_seccion[t["seccion"]] = por_seccion.get(t["seccion"], 0) + 1
        finales.append(t)
    return finales, fallas


def sismos():
    lista, fallas = [], []
    try:
        datos = json.loads(bajar("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson"))
        for f in datos["features"]:
            p, (lon, lat, prof) = f["properties"], f["geometry"]["coordinates"][:3]
            lista.append({
                "mag": round(p["mag"], 1), "lugar": p["place"] or "", "lat": round(lat, 2), "lon": round(lon, 2),
                "prof_km": round(prof), "fecha": datetime.fromtimestamp(p["time"] / 1000, timezone.utc).isoformat(timespec="minutes"),
                "enlace": p["url"], "fuente": "USGS", "tsunami": bool(p.get("tsunami")), "alerta": p.get("alert"),
            })
    except Exception as e:
        fallas.append({"fuente": "USGS", "error": str(e)[:160]})
    try:
        raiz = ET.fromstring(bajar("http://www.ssn.unam.mx/rss/ultimos-sismos.xml"))
        for it in raiz.findall(".//item"):
            m = re.match(r"\s*([\d.]+),\s*(.+)", it.findtext("title") or "")
            d = re.search(r"Fecha:(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})", it.findtext("description") or "")
            if not m or not d or float(m.group(1)) < 4.0:
                continue
            cuando = datetime.fromisoformat(d.group(1)).replace(tzinfo=CDMX).astimezone(timezone.utc)
            if AHORA - cuando > timedelta(hours=24):
                continue
            lat, lon = float(it.findtext("geo:lat", namespaces=NS)), float(it.findtext("geo:long", namespaces=NS))
            # Si el USGS ya lo trae (mismo lugar y misma hora), no se repite.
            if any(abs(s["lat"] - lat) < 1 and abs(s["lon"] - lon) < 1 and abs(datetime.fromisoformat(s["fecha"]) - cuando) < timedelta(minutes=10) for s in lista):
                continue
            lista.append({
                "mag": float(m.group(1)), "lugar": re.sub(r"\s+", " ", m.group(2)).strip(), "lat": lat, "lon": lon,
                "prof_km": None, "fecha": cuando.isoformat(timespec="minutes"),
                "enlace": (it.findtext("link") or "").strip(), "fuente": "SSN (UNAM)", "tsunami": False, "alerta": None,
            })
    except Exception as e:
        fallas.append({"fuente": "SSN", "error": str(e)[:160]})
    lista.sort(key=lambda s: s["mag"], reverse=True)
    return lista[:40], fallas


def dolar():
    try:
        d = json.loads(bajar("https://api.frankfurter.app/latest?from=USD&to=MXN"))
        return {"valor": round(d["rates"]["MXN"], 2), "fecha": d["date"], "fuente": "Banco Central Europeo (vía Frankfurter)"}, None
    except Exception as e:
        return None, {"fuente": "Frankfurter", "error": str(e)[:160]}


def main():
    titulares, fallas = armar_titulares()
    lista_sismos, fallas_sismos = sismos()
    usd, falla_usd = dolar()
    fallas += fallas_sismos + ([falla_usd] if falla_usd else [])
    previo = {}
    if SALIDA.exists():
        try:
            previo = json.loads(SALIDA.read_text(encoding="utf-8"))
        except ValueError:
            previo = {}
    if usd is None:  # si falla, se conserva el último valor bueno
        usd = previo.get("dolar")
    if not titulares and previo.get("titulares"):
        print("Sin titulares nuevos: se conserva el archivo anterior.", file=sys.stderr)
        titulares = previo["titulares"]
    datos = {
        "actualizado": AHORA.astimezone(CDMX).isoformat(timespec="minutes"),
        "nota": "Titulares tal como los publican las fuentes. Todavía sin trasfondo ni verificación de Trasfondo.",
        "dolar": usd,
        "sismos": lista_sismos,
        "titulares": titulares,
        "fallas": fallas,
    }
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    secciones = {}
    for t in titulares:
        secciones[t["seccion"]] = secciones.get(t["seccion"], 0) + 1
    print(f"{len(titulares)} titulares {secciones} · {len(lista_sismos)} sismos · dólar {usd and usd['valor']} · {len(fallas)} fallas")
    for f in fallas:
        print("  falla:", f["fuente"][:70], "→", f["error"], file=sys.stderr)


if __name__ == "__main__":
    main()
