"use strict";

const ESTADOS = {
  confirmado: "Confirmado",
  desarrollo: "En desarrollo",
  disputado: "Disputado",
  falso: "Falso"
};
const COLORES = { confirmado: "#3DD68C", desarrollo: "#F5B82E", disputado: "#FF7AB0", falso: "#FF5A47" };
const LLAVE_GUARDADO = "trasfondo.guardado";
const LLAVE_GUSTOS = "trasfondo.gustos";

const $ = (s, r = document) => r.querySelector(s);
const estado = { edicion: null, mundo: null, vivo: null, filtro: "todo", filtroMinuto: "todo", vista: "hoy", activa: null, sismo: null };

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let guardado = new Set(leer(LLAVE_GUARDADO, []));
let gustos = leer(LLAVE_GUSTOS, {});

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fechaCorta = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es-MX", { day: "numeric", month: "short" }).replace(".", "");
const ZONA = "America/Mexico_City";
function hace(iso) {
  if (!iso) return "";
  const min = Math.round((Date.now() - new Date(iso)) / 60000);
  if (min < 2) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  return new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short", timeZone: ZONA }).replace(".", "");
}
const icono = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

function aviso(texto) {
  const a = $("#aviso");
  a.textContent = texto;
  a.classList.add("ver");
  clearTimeout(aviso.t);
  aviso.t = setTimeout(() => a.classList.remove("ver"), 1800);
}

function noticiasVisibles() {
  const todas = estado.edicion.noticias;
  return estado.filtro === "todo" ? todas : todas.filter((n) => n.seccion === estado.filtro);
}

/* ---------- Barra y filtros ---------- */
function pintarBarra() {
  const d = new Date(estado.edicion.edicion);
  const dia = d.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
  const hora = d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });
  $("#edicion").textContent = `${dia} · edición ${hora}`;

  const presentes = new Set(estado.edicion.noticias.map((n) => n.seccion));
  const opciones = [["todo", "Todo"], ...Object.entries(estado.edicion.secciones).filter(([k]) => presentes.has(k))];
  $("#filtros").innerHTML = opciones
    .map(([k, nombre]) => `<button type="button" class="filtro" data-filtro="${k}" aria-pressed="${k === estado.filtro}">${esc(nombre)}</button>`)
    .join("");
}

/* ---------- Feed ---------- */
function htmlNota(n, i, total) {
  const seccion = estado.edicion.secciones[n.seccion] || n.seccion;
  let fondo;
  if (n.cifra) {
    fondo = `<div class="nota-sin-foto"><div class="nota-cifra">${esc(n.cifra.valor)}<small>${esc(n.cifra.unidad)}</small></div></div>`;
  } else if (n.foto) {
    const foco = n.foto.foco ? ` style="object-position:${esc(n.foto.foco)}"` : "";
    fondo = `<img class="nota-foto" src="${esc(n.foto.url)}" alt="" referrerpolicy="no-referrer"${foco} ${i > 1 ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`;
  } else {
    fondo = `<div class="nota-sin-foto"><div class="nota-codigo">${esc(n.id.toUpperCase())}</div></div>`;
  }
  const credito = n.foto ? `<span class="credito">Foto: ${esc(n.foto.credito)}</span>` : "";
  const g = guardado.has(n.id);
  const s = gustos[n.id] === 1;
  const verOjo = n.ojo && (n.ojoVisible || n.estado !== "confirmado");
  const nombres = n.fuentes.map((f) => f.nombre);
  const segun = nombres.length > 2 ? `${nombres.slice(0, 2).join(", ")} y ${nombres.length - 2} más` : nombres.join(" y ");
  const cuando = (n.contexto ? "Contexto · " : "") + fechaCorta(n.fecha);
  return `<article class="nota" id="${esc(n.id)}" data-id="${esc(n.id)}" aria-roledescription="noticia" aria-label="${i + 1} de ${total}: ${esc(n.titulo)}">
    ${fondo}
    <div class="nota-velo-top"></div><div class="nota-velo"></div>
    <div class="sellos">
      <button type="button" class="sello e-${n.estado}" data-accion="trasfondo" aria-label="Estado: ${ESTADOS[n.estado]}. Ver trasfondo">${ESTADOS[n.estado]}</button>
      ${verOjo ? `<button type="button" class="ojo-pill" data-accion="trasfondo" aria-label="Ojo: esta noticia tiene un matiz. Ver trasfondo">${icono("ojo")}Ojo</button>` : ""}
    </div>
    <div class="pista" aria-hidden="true"><i style="top:${((i / total) * 100).toFixed(2)}%;height:${(100 / total).toFixed(2)}%"></i></div>
    <div class="nota-texto">
      <div class="nota-fuente">Según ${esc(segun)}</div>
      <h2 class="nota-titulo">${esc(n.titulo)}</h2>
      <p class="nota-resumen" data-accion="expandir">${esc(n.resumen)}</p>
      <div class="nota-meta">${esc(seccion)} · ${esc(n.lugar)} · ${cuando}${credito}</div>
      <button type="button" class="nota-leer" data-accion="trasfondo">${icono("capas")}Ver trasfondo</button>
    </div>
    <div class="riel">
      <button type="button" data-accion="guardar" aria-pressed="${g}" aria-label="Guardar">${icono("guardar")}<span>${g ? "Guardada" : "Guardar"}</span></button>
      <button type="button" data-accion="compartir" aria-label="Compartir">${icono("compartir")}<span>Compartir</span></button>
      <button type="button" class="sirve" data-accion="sirve" aria-pressed="${s}" aria-label="Me sirve">${icono("sirve")}<span>Me sirve</span></button>
    </div>
  </article>`;
}

function htmlFinal(lista) {
  const cuenta = (e) => lista.filter((n) => n.estado === e).length;
  const d = new Date(estado.edicion.edicion);
  const hora = d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `<section class="nota nota-final" aria-label="Fin de la edición">
    <h2>Estás<br>al día</h2>
    <p>Leíste la edición de las ${hora}. ${esc(estado.edicion.nota)}</p>
    <div class="conteo">
      <div><b>${cuenta("confirmado")}</b>Confirmadas</div>
      <div><b>${cuenta("desarrollo")}</b>En desarrollo</div>
      <div><b>${cuenta("disputado") + cuenta("falso")}</b>En duda</div>
    </div>
  </section>`;
}

function pintarFeed() {
  const lista = noticiasVisibles();
  const feed = $("#vista-hoy");
  feed.innerHTML = lista.map((n, i) => htmlNota(n, i, lista.length)).join("") + htmlFinal(lista);
  feed.scrollTop = 0;
  feed.querySelectorAll(".nota-foto").forEach((img) => {
    img.addEventListener("error", () => {
      const n = estado.edicion.noticias.find((x) => x.id === img.closest(".nota").dataset.id);
      img.outerHTML = `<div class="nota-sin-foto"><div class="nota-codigo">${esc(n.id.toUpperCase())}</div></div>`;
    }, { once: true });
  });
}

function irANoticia(id) {
  if (!estado.edicion.noticias.some((n) => n.id === id)) return;
  if (estado.filtro !== "todo" && !noticiasVisibles().some((n) => n.id === id)) {
    estado.filtro = "todo";
    pintarBarra();
    pintarFeed();
  }
  mostrarVista("hoy");
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ block: "start" });
}

/* ---------- Acciones ---------- */
function alternarGuardado(id) {
  guardado.has(id) ? guardado.delete(id) : guardado.add(id);
  escribir(LLAVE_GUARDADO, [...guardado]);
  const on = guardado.has(id);
  document.querySelectorAll(`[data-id="${id}"] [data-accion="guardar"], .hoja [data-accion="guardar"]`).forEach((b) => {
    b.setAttribute("aria-pressed", on);
    const t = b.querySelector("span");
    if (t) t.textContent = on ? "Guardada" : "Guardar";
  });
  aviso(on ? "Guardada" : "Ya no está en Guardado");
  if (estado.vista === "guardado") pintarGuardado();
}

function alternarSirve(id) {
  gustos[id] === 1 ? delete gustos[id] : (gustos[id] = 1);
  escribir(LLAVE_GUSTOS, gustos);
  const on = gustos[id] === 1;
  document.querySelectorAll(`[data-id="${id}"] [data-accion="sirve"], .hoja [data-accion="sirve"]`).forEach((b) => b.setAttribute("aria-pressed", on));
  if (on) aviso("Anotado: te sirve este tema");
}

async function compartir(id) {
  const n = estado.edicion.noticias.find((x) => x.id === id);
  const url = `${location.origin}${location.pathname}#${id}`;
  const texto = `${n.titulo}\n\n${n.resumen}\n\nEstado: ${ESTADOS[n.estado]}`;
  if (navigator.share) {
    try { await navigator.share({ title: n.titulo, text: texto, url }); } catch {}
    return;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(texto + "\n" + url)}`, "_blank", "noopener");
}

/* ---------- Hoja de trasfondo ---------- */
function abrirTrasfondo(id) {
  const n = estado.edicion.noticias.find((x) => x.id === id);
  const t = n.trasfondo;
  const g = guardado.has(id);
  const s = gustos[id] === 1;
  $("#hoja-cuerpo").innerHTML = `
    <span class="sello e-${n.estado}">${ESTADOS[n.estado]}</span>
    <h2 id="hoja-titulo">${esc(n.titulo)}</h2>
    <div class="lugar">${esc(estado.edicion.secciones[n.seccion])} · ${esc(n.lugar)} · ${n.contexto ? "Contexto · " : ""}${fechaCorta(n.fecha)}</div>
    <p class="hoja-resumen">${esc(n.resumen)}</p>
    ${n.ojo ? `<div class="ojo e-${n.estado}">${icono("ojo")}<p>${esc(n.ojo)}</p></div>` : ""}
    <h3>Cómo se llegó aquí</h3><p>${esc(t.como)}</p>
    <h3>Qué implica</h3><p>${esc(t.implica)}</p>
    <h3>Puntos de vista</h3>
    <ul class="puntos">${t.puntos.map((p) => `<li><b>${esc(p.quien)}</b><span>${esc(p.dice)}</span></li>`).join("")}</ul>
    <h3>Fuentes</h3>
    <ul class="fuentes">${n.fuentes.map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.nombre)}${icono("enlace")}</a></li>`).join("")}</ul>
    <div class="hoja-acciones" data-id-hoja="${esc(id)}">
      <button type="button" data-accion="guardar" aria-pressed="${g}">${icono("guardar")}<span>${g ? "Guardada" : "Guardar"}</span></button>
      <button type="button" data-accion="compartir">${icono("compartir")}Compartir</button>
      <button type="button" data-accion="sirve" aria-pressed="${s}">${icono("sirve")}Me sirve</button>
    </div>`;
  const hoja = $("#hoja");
  hoja.dataset.id = id;
  if (!hoja.open) hoja.showModal();
  $("#hoja-cuerpo").scrollTop = 0;
  $("#hoja-cerrar").focus();
}

/* ---------- Al minuto (fase 2) ---------- */
async function cargarVivo() {
  try {
    const r = await fetch("data/vivo.json", { cache: "no-cache" });
    if (!r.ok) return;
    estado.vivo = await r.json();
  } catch { return; }
  if (estado.vista === "minuto") pintarMinuto();
  if (estado.vista === "mapa") pintarMapa();
}

function pintarMinuto() {
  const v = estado.vivo;
  const caja = $("#lista-minuto");
  if (!v) {
    $("#minuto-estado").textContent = "";
    $("#minuto-filtros").innerHTML = "";
    caja.innerHTML = `<ul class="lista"><li class="vacio">${icono("minuto")}Aquí aparecen los titulares de todo el mundo, cada 30 minutos. Todavía no llegan: revisa tu conexión.</li></ul>`;
    return;
  }
  const secciones = estado.edicion.secciones;
  $("#minuto-estado").innerHTML = `<b>Actualizado ${esc(hace(v.actualizado))}.</b> ${esc(v.nota)}`;
  const presentes = Object.keys(secciones).filter((k) => v.titulares.some((t) => t.seccion === k));
  if (estado.filtroMinuto !== "todo" && !presentes.includes(estado.filtroMinuto)) estado.filtroMinuto = "todo";
  $("#minuto-filtros").innerHTML = [["todo", "Todo"], ...presentes.map((k) => [k, secciones[k]])]
    .map(([k, n]) => `<button type="button" class="filtro" data-fmin="${k}" aria-pressed="${k === estado.filtroMinuto}">${esc(n)}</button>`).join("");
  const grupos = (estado.filtroMinuto === "todo" ? presentes : [estado.filtroMinuto])
    .map((k) => [k, v.titulares.filter((t) => t.seccion === k).slice(0, estado.filtroMinuto === "todo" ? 5 : 14)]);
  caja.innerHTML = grupos.map(([k, lista]) => `
    <h2 class="grupo-titulo">${esc(secciones[k])}</h2>
    <ul class="titulares">${lista.map((t) => `<li><a class="titular" href="${esc(t.enlace)}" target="_blank" rel="noopener noreferrer">
      <span><b>${esc(t.titulo)}</b><small>${esc(t.fuente)} · ${esc(hace(t.fecha))}${t.idioma !== "es" ? `<span class="idioma">${esc(t.idioma.toUpperCase())}</span>` : ""}</small></span>
      ${t.foto ? `<img src="${esc(t.foto)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ""}
    </a></li>`).join("")}</ul>`).join("");
  caja.querySelectorAll("img").forEach((img) => img.addEventListener("error", () => img.remove(), { once: true }));
}

const RUMBOS = { N: "norte", S: "sur", E: "este", W: "oeste", NE: "noreste", NW: "noroeste", SE: "sureste", SW: "suroeste" };
function lugarSismo(t) {
  // El USGS escribe en inglés ("76 km SSW of Ende, Indonesia"); se pasa a español lo más común.
  return t
    .replace(/^(\d+) km ([NSEW]{1,3}) of /, (_, km, r) => `A ${km} km al ${RUMBOS[r] || RUMBOS[r.slice(-2)] || r} de `)
    .replace(/^(North|South|East|West)(east|west)? of /i, (m) => ({ north: "Al norte de ", south: "Al sur de ", east: "Al este de ", west: "Al oeste de " }[m.split(" ")[0].toLowerCase()] || m))
    .replace(/ region$/i, " (región)")
    .replace(/\b(Japan|Philippines|Mexico|Peru|Papua New Guinea|Turkey|Iran|Taiwan|Russia|Greece|Italy|Fiji|New Zealand|Solomon Islands|Afghanistan|Pakistan|Mid-Atlantic Ridge|Kermadec Islands|South Sandwich Islands|Northern Mariana Islands|Dominican Republic|Haiti|Panama|Spain|Morocco|Algeria|Tajikistan|Kyrgyzstan|Kazakhstan|Myanmar|Antarctica)\b/g, (p) => PAISES[p] || p);
}
const PAISES = {
  Japan: "Japón", Philippines: "Filipinas", Mexico: "México", Peru: "Perú", "Papua New Guinea": "Papúa Nueva Guinea",
  Turkey: "Turquía", Iran: "Irán", Taiwan: "Taiwán", Russia: "Rusia", Greece: "Grecia", Italy: "Italia", Fiji: "Fiyi",
  "New Zealand": "Nueva Zelanda", "Solomon Islands": "Islas Salomón", Afghanistan: "Afganistán", Pakistan: "Pakistán",
  "Mid-Atlantic Ridge": "Dorsal mesoatlántica", "Kermadec Islands": "Islas Kermadec", "South Sandwich Islands": "Islas Sandwich del Sur",
  "Northern Mariana Islands": "Islas Marianas del Norte", "Dominican Republic": "República Dominicana", Haiti: "Haití", Panama: "Panamá",
  Spain: "España", Morocco: "Marruecos", Algeria: "Argelia", Tajikistan: "Tayikistán", Kyrgyzstan: "Kirguistán", Kazakhstan: "Kazajistán",
  Myanmar: "Birmania", Antarctica: "Antártida"
};

/* ---------- Mapa ---------- */
function proyectar(lat, lon) {
  const m = estado.mundo;
  const cols = m.rows[0].length, filas = m.rows.length;
  const x = (lon - (m.left - m.step / 2)) / (cols * m.step);
  const y = (m.top + m.step / 2 - lat) / (filas * m.step);
  return { x, y };
}

function pintarMapa() {
  const m = estado.mundo;
  const lienzo = $("#mapa-lienzo");
  const caja = $("#mapa-lamina").getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  lienzo.width = Math.round(caja.width * dpr);
  lienzo.height = Math.round(caja.height * dpr);
  const ctx = lienzo.getContext("2d");
  ctx.scale(dpr, dpr);
  const cols = m.rows[0].length, filas = m.rows.length;
  const cw = caja.width / cols, ch = caja.height / filas;
  const r = Math.max(0.7, Math.min(cw, ch) * 0.36);
  ctx.fillStyle = "#2A2F39";
  m.rows.forEach((fila, y) => {
    for (let x = 0; x < fila.length; x++) {
      if (fila[x] === "1") { ctx.beginPath(); ctx.arc(x * cw + cw / 2, y * ch + ch / 2, r, 0, Math.PI * 2); ctx.fill(); }
    }
  });

  const lista = estado.edicion.noticias;
  const vistos = {};
  $("#mapa-marcas").innerHTML = lista.map((n) => {
    const p = proyectar(n.lat, n.lon);
    // Si dos noticias caen en el mismo lugar, se separan un poco para poder tocar las dos.
    const clave = `${Math.round(n.lat)}:${Math.round(n.lon)}`;
    const k = (vistos[clave] = (vistos[clave] || 0) + 1) - 1;
    p.x += (k * 22) / caja.width;
    return `<button type="button" class="marca-mapa" data-mapa="${esc(n.id)}" style="left:${(p.x * 100).toFixed(2)}%;top:${(p.y * 100).toFixed(2)}%" aria-label="${esc(n.lugar)}: ${esc(n.titulo)}"><i style="background:${COLORES[n.estado]}"></i></button>`;
  }).join("");

  $("#lista-mapa").innerHTML = lista.map((n) => `<li data-fila="${esc(n.id)}"><button type="button" data-ir="${esc(n.id)}"><i class="punto-${n.estado}"></i><span><b>${esc(n.titulo)}</b><small>${esc(n.lugar)} · ${ESTADOS[n.estado]}</small></span></button></li>`).join("");

  const cuenta = (e) => lista.filter((n) => n.estado === e).length;
  const vivo = estado.vivo;
  let usd = estado.edicion.indicadores.find((x) => x.id === "usd");
  if (vivo?.dolar) usd = { valor: vivo.dolar.valor.toFixed(2), fecha: fechaCorta(vivo.dolar.fecha) };
  const sismos = vivo?.sismos || [];
  $("#indicadores").innerHTML = `
    <div><b>${esc(usd.valor)}</b><span>Dólar · ${esc(usd.fecha)}</span></div>
    <div><b>${lista.length}</b><span>Noticias</span></div>
    <div><b>${cuenta("disputado") + cuenta("falso")}</b><span>En duda</span></div>
    <div><b>${vivo ? sismos.length : "–"}</b><span>Sismos · 24 h</span></div>`;

  // Sismos: aros cuyo tamaño crece con la magnitud. Debajo, la lista con enlace a la fuente.
  $("#mapa-marcas").insertAdjacentHTML("afterbegin", sismos.map((q, i) => {
    const p = proyectar(q.lat, q.lon);
    const d = Math.round(Math.max(12, 6 + (q.mag - 4) * 8));
    return `<button type="button" class="marca-sismo${q.mag >= 6 ? " fuerte" : ""}" data-sismo="${i}" style="left:${(p.x * 100).toFixed(2)}%;top:${(p.y * 100).toFixed(2)}%;width:${d}px;height:${d}px" aria-label="Sismo de magnitud ${q.mag}: ${esc(lugarSismo(q.lugar))}"></button>`;
  }).join(""));
  $("#bloque-sismos").innerHTML = vivo ? `
    <h2 class="sismos-titulo">Sismos de las últimas 24 horas</h2>
    <p class="mapa-nota">Magnitud 4.5 o más en el mundo y 4 o más en México. Fuentes: USGS y SSN de la UNAM. Actualizado ${esc(hace(vivo.actualizado))}.</p>
    ${sismos.length ? `<ul class="lista" id="lista-sismos">${sismos.map((q, i) => `<li data-fila-sismo="${i}"><a class="sismo" href="${esc(q.enlace)}" target="_blank" rel="noopener noreferrer"><span class="mag">${q.mag.toFixed(1)}</span><span><b>${esc(lugarSismo(q.lugar))}</b><small>${esc(hace(q.fecha))} · ${new Date(q.fecha).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: ZONA })} CDMX${q.prof_km != null ? ` · ${q.prof_km} km de profundidad` : ""}${q.tsunami ? " · aviso de tsunami" : ""} · ${esc(q.fuente)}</small></span></a></li>`).join("")}</ul>` : `<p class="vacio">Sin sismos fuertes en las últimas 24 horas.</p>`}` : "";
}

function resaltarEnMapa(id) {
  document.querySelectorAll(".marca-mapa").forEach((b) => b.classList.toggle("activa", b.dataset.mapa === id));
  document.querySelectorAll("#lista-mapa li").forEach((li) => li.classList.toggle("activa", li.dataset.fila === id));
  const fila = document.querySelector(`#lista-mapa li[data-fila="${id}"]`);
  if (fila) fila.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

/* ---------- Guardado ---------- */
function pintarGuardado() {
  const lista = estado.edicion.noticias.filter((n) => guardado.has(n.id));
  $("#lista-guardado").innerHTML = lista.length
    ? lista.map((n) => `<li><button type="button" data-ir="${esc(n.id)}"><i class="punto-${n.estado}"></i><span><b>${esc(n.titulo)}</b><small>${esc(estado.edicion.secciones[n.seccion])} · ${ESTADOS[n.estado]}</small></span></button></li>`).join("")
    : `<li class="vacio">${icono("guardar")}Aquí quedan las noticias que guardes. Toca el marcador a la derecha de cualquier noticia para tenerla a mano.</li>`;
}

/* ---------- Vistas ---------- */
function mostrarVista(v) {
  estado.vista = v;
  $("#vista-hoy").hidden = v !== "hoy";
  $("#vista-mapa").hidden = v !== "mapa";
  $("#vista-guardado").hidden = v !== "guardado";
  $("#vista-minuto").hidden = v !== "minuto";
  $("#barra").classList.toggle("oculta", v !== "hoy");
  document.querySelectorAll(".tab").forEach((t) => { if (t.dataset.vista === v) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current"); });
  if (v === "mapa") {
    pintarMapa();
    const n = estado.edicion.noticias.find((x) => x.id === estado.activa) || estado.edicion.noticias[0];
    const mapa = $("#mapa");
    mapa.scrollLeft = proyectar(n.lat, n.lon).x * mapa.scrollWidth - mapa.clientWidth / 2;
    if (estado.activa) resaltarEnMapa(estado.activa);
  }
  if (v === "guardado") pintarGuardado();
  if (v === "minuto") pintarMinuto();
}

/* ---------- Eventos ---------- */
function conectar() {
  document.addEventListener("click", (e) => {
    const resumen = e.target.closest(".nota-resumen");
    if (resumen) { resumen.classList.toggle("abierto"); return; }
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.filtro) {
      estado.filtro = b.dataset.filtro;
      pintarBarra();
      pintarFeed();
      return;
    }
    if (b.dataset.vista) return mostrarVista(b.dataset.vista);
    if (b.dataset.fmin) { estado.filtroMinuto = b.dataset.fmin; pintarMinuto(); return; }
    if (b.dataset.sismo) {
      document.querySelectorAll(".marca-sismo").forEach((m) => m.classList.toggle("activa", m === b));
      document.querySelectorAll("#lista-sismos li").forEach((li) => li.classList.toggle("activa", li.dataset.filaSismo === b.dataset.sismo));
      document.querySelector(`#lista-sismos li[data-fila-sismo="${b.dataset.sismo}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    if (b.dataset.ir) return irANoticia(b.dataset.ir);
    if (b.dataset.mapa) { estado.activa = b.dataset.mapa; return resaltarEnMapa(b.dataset.mapa); }
    if (b.id === "hoja-cerrar") return $("#hoja").close();
    const acc = b.dataset.accion;
    if (!acc) return;
    const id = b.closest("[data-id]")?.dataset.id || $("#hoja").dataset.id;
    if (acc === "trasfondo") abrirTrasfondo(id);
    if (acc === "guardar") alternarGuardado(id);
    if (acc === "sirve") alternarSirve(id);
    if (acc === "compartir") compartir(id);
  });

  $("#hoja").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      // El sello "se estampa" cada vez que una noticia entra a la pantalla.
      en.target.classList.toggle("en-vista", en.isIntersecting);
      if (en.isIntersecting && en.target.dataset.id) {
        estado.activa = en.target.dataset.id;
        history.replaceState(null, "", `#${en.target.dataset.id}`);
      }
    });
  }, { root: $("#vista-hoy"), threshold: 0.6 });
  new MutationObserver(() => document.querySelectorAll(".nota[data-id]").forEach((n) => obs.observe(n))).observe($("#vista-hoy"), { childList: true });

  document.addEventListener("keydown", (e) => {
    if (estado.vista !== "hoy" || $("#hoja").open) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "j" || e.key === "k") {
      const feed = $("#vista-hoy");
      feed.scrollBy({ top: (e.key === "ArrowDown" || e.key === "j" ? 1 : -1) * feed.clientHeight });
      e.preventDefault();
    }
  });

  let t;
  // "Al minuto" se refresca al volver a la app y cada 10 minutos con la app abierta.
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") cargarVivo(); });
  setInterval(cargarVivo, 10 * 60 * 1000);

  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (estado.vista === "mapa") pintarMapa(); }, 150); });
}

/* ---------- Inicio ---------- */
async function iniciar() {
  try {
    const [ed, mundo] = await Promise.all([
      fetch("data/edicion.json", { cache: "no-cache" }).then((r) => r.json()),
      fetch("data/mundo.json").then((r) => r.json())
    ]);
    estado.edicion = ed;
    estado.mundo = mundo;
  } catch {
    $("#vista-hoy").innerHTML = `<section class="nota nota-final"><h2>Sin<br>edición</h2><p>No se pudo cargar la edición. Revisa tu conexión y vuelve a abrir la app.</p></section>`;
    return;
  }
  conectar();
  pintarBarra();
  pintarFeed();
  const ancla = decodeURIComponent(location.hash.slice(1));
  if (ancla === "al-minuto") mostrarVista("minuto");
  else if (ancla) irANoticia(ancla);
  cargarVivo();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}

iniciar();
