import { CONFIG, listo, enlaceWhatsApp, dominio } from './config.js';
import { PAQUETES, EXTRAS, DISENOS, pesos } from './catalogo.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const icono = (id) => `<svg aria-hidden="true"><use href="/img/iconos.svg#${id}"/></svg>`;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Enlaces de WhatsApp: <a data-wa> usa el mensaje general, <a data-wa="texto"> uno propio.
function activarWhatsApp(raiz = document) {
  $$('[data-wa]', raiz).forEach((a) => {
    a.href = enlaceWhatsApp(a.dataset.wa || undefined);
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

// Cambia "darbyinvita.com" en los textos por el dominio configurado.
function aplicarDominio() {
  const d = dominio();
  if (d === 'darbyinvita.com') return;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    if (w.currentNode.nodeValue.includes('darbyinvita.com')) {
      w.currentNode.nodeValue = w.currentNode.nodeValue.replaceAll('darbyinvita.com', d);
    }
  }
}

// Llena los textos marcados con data-config; si el dato no está listo, deja el texto por defecto o esconde la fila.
function aplicarConfig() {
  const numero = CONFIG.whatsapp.replace(/\D/g, '');
  const valores = {
    ...CONFIG,
    titularVisible: listo(CONFIG.transferencia.titular) ? CONFIG.transferencia.titular : CONFIG.responsable,
    whatsappVisible: listo(CONFIG.whatsapp) ? numero.replace(/^52(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3') : '',
  };
  $$('[data-config]').forEach((el) => {
    const v = valores[el.dataset.config];
    if (listo(v)) el.textContent = v;
  });
  $$('[data-config-fila]').forEach((el) => { el.hidden = !listo(CONFIG[el.dataset.configFila]); });
}

function pintarPaquetes() {
  const planes = $('#planes');
  if (planes) {
    planes.innerHTML = Object.entries(PAQUETES).map(([id, p]) => `
      <article class="plan${p.destacado ? ' destacado' : ''}">
        ${p.destacado ? '<span class="insignia">El más elegido</span>' : ''}
        <h3>${p.nombre}</h3>
        <p class="para">${p.para}</p>
        <p class="precio">${pesos(p.precio)}<small>MXN</small></p>
        <ul>${p.incluye.map((i) => `<li>${icono('check')}<span>${i}</span></li>`).join('')}</ul>
        <a class="btn ${p.destacado ? 'btn-rosa' : 'btn-borde'}" href="/pedido/?paquete=${id}">Elegir ${p.nombre}</a>
        <p class="entrega">Entrega en ${p.entrega}${id !== 'basico' ? ', aparta con 50%' : ''}</p>
      </article>`).join('');
  }
  const extras = $('#extras');
  if (extras) {
    extras.innerHTML = Object.values(EXTRAS)
      .map((e) => `<li><span>${e.nombre}</span> <b>+${pesos(e.precio)}</b></li>`).join('');
  }
  const tabla = $('#tabla-comparar');
  if (tabla) {
    const filas = [
      ['Diseño con tus colores', 1, 1, 1], ['Ubicación con Maps y Waze', 1, 1, 1], ['Cuenta regresiva', 1, 1, 1],
      ['Confirmación por WhatsApp', 0, 1, 1], ['Música de fondo', 0, 1, 1], ['Itinerario y vestimenta', 0, 1, 1],
      ['Mesa de regalos', 0, 1, 1], ['Galería de fotos', 0, 1, 1], ['Hospedaje sugerido', 0, 1, 1],
      ['Rondas de cambios', 'Correcciones', '2', 'Hasta tu evento'],
      ['Enlace por familia con pases', 0, 0, 1], ['Pase QR y Wallet', 0, 0, 1], ['Español e inglés', 0, 0, 1],
      ['En línea', '6 meses', '12 meses', '12 meses'], ['Entrega', '48 h', '48 h', '72 h'],
      ['Precio', ...Object.values(PAQUETES).map((p) => pesos(p.precio))],
    ];
    const celda = (v) => v === 1 ? `<td>${icono('check')}<span class="sr">Incluido</span></td>`
      : v === 0 ? '<td class="no">—<span class="sr">No incluido</span></td>' : `<td>${v}</td>`;
    tabla.innerHTML = `<thead><tr><th scope="col"><span class="sr">Función</span></th>${Object.values(PAQUETES)
      .map((p) => `<th scope="col"${p.destacado ? ' class="dest"' : ''}>${p.nombre}</th>`).join('')}</tr></thead>
      <tbody>${filas.map(([n, ...v]) => `<tr><th scope="row">${n}</th>${v.map(celda).join('')}</tr>`).join('')}</tbody>`;
  }
}

/* ---------- Portada: la invitación recibe su matasellos ---------- */
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const aFecha = (f) => { const [d, m, a] = f.split('·').map((x) => Number(x.trim())); return new Date(a, m - 1, d); };
const aSlug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/\s+y\s+|&/g, 'y').replace(/[^a-z0-9]+/g, '').slice(0, 24);

function portada() {
  const escena = $('#escena');
  if (!escena) return;
  $$('.dom', escena).forEach((el) => (el.textContent = dominio()));
  const tarjeta = $('#tarjeta');
  const sello = $('#matasellos');
  const slug = $('#slug');
  const entrada = $('#probador-nombres');
  const chips = $('#chips-evento');
  const pedir = $('#hero-pedir');
  // Un diseño por tipo de evento para el probador
  const opciones = [];
  DISENOS.forEach((d) => { if (!opciones.some((o) => o.evento === d.evento)) opciones.push(d); });
  let actual = opciones[0];
  let propio = '';
  let turno = 0;

  function pintar() {
    $('#inv-etiqueta').textContent = actual.etiqueta;
    $('#inv-nombres').textContent = propio || actual.nombres;
    $('#inv-fecha').textContent = actual.fecha;
    $('#inv-lugar').textContent = actual.lugar;
    const f = aFecha(actual.fecha);
    $('#inv-dias').textContent = Math.max(1, Math.ceil((f - Date.now()) / 864e5));
    $('#ms-dia').textContent = `${String(f.getDate()).padStart(2, '0')} ${MESES[f.getMonth()]}`;
    $('#ms-anio').textContent = f.getFullYear();
    tarjeta.style.setProperty('--inv-fondo', actual.fondo);
    tarjeta.style.setProperty('--inv-tinta', actual.tinta);
    tarjeta.style.setProperty('--inv-acento', actual.acento);
    const q = new URLSearchParams({ diseno: actual.id });
    if (propio) q.set('nombres', propio);
    pedir.href = `/pedido/?${q}`;
  }

  async function escribir(texto) {
    const mio = ++turno;
    if (reducido) { slug.textContent = texto; return; }
    while (slug.textContent && !texto.startsWith(slug.textContent)) {
      if (mio !== turno) return;
      slug.textContent = slug.textContent.slice(0, -1);
      await espera(25);
    }
    for (const letra of texto.slice(slug.textContent.length)) {
      if (mio !== turno) return;
      slug.textContent += letra;
      await espera(65);
    }
  }

  // El único movimiento automático de la página: el matasellos cae sobre la invitación.
  function sellar() {
    if (reducido) return;
    sello.classList.remove('golpe');
    void sello.getBoundingClientRect();
    sello.classList.add('golpe');
  }

  chips.innerHTML = opciones.map((d, i) =>
    `<button type="button" class="chip" role="radio" aria-checked="${i === 0}" data-id="${d.id}">${d.evento}</button>`).join('');
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b || b.dataset.id === actual.id) return;
    actual = opciones.find((d) => d.id === b.dataset.id);
    chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-checked', String(c === b)));
    pintar();
    sellar();
    escribir(aSlug(propio || actual.nombres));
  });
  chips.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const lista = [...chips.children];
    const i = lista.indexOf(document.activeElement);
    const sig = lista[(i + (e.key === 'ArrowRight' ? 1 : lista.length - 1)) % lista.length];
    sig.focus(); sig.click();
  });

  let pausa;
  entrada.addEventListener('input', () => {
    propio = entrada.value.trim();
    pintar();
    clearTimeout(pausa);
    pausa = setTimeout(() => escribir(aSlug(propio || actual.nombres)), 250);
  });

  pintar();
  if (reducido) slug.textContent = aSlug(actual.nombres);
  else (async () => { await espera(350); sellar(); await espera(300); escribir(aSlug(actual.nombres)); })();
}

/* ---------- Ejemplo real dentro del celular ---------- */
function ejemplo() {
  const marco = $('#marco-demo');
  if (!marco) return;
  const cargar = () => { if (marco.getAttribute('src') === 'about:blank') marco.src = marco.dataset.src; };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cargar(); io.disconnect(); } }, { rootMargin: '400px' });
    io.observe(marco);
  } else cargar();
  const chips = $('#chips-demo');
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-checked', String(c === b)));
    const url = b.dataset.demo + (b.dataset.demo === '/anayluis/' ? '?invitado=Familia%20P%C3%A9rez&pases=4' : '');
    marco.src = url;
    $('#abrir-demo').href = url;
  });
}

/* ---------- Catálogo de diseños ---------- */
function galeria() {
  const g = $('#galeria');
  if (!g) return;
  g.innerHTML = DISENOS.map((d) => `
    <article class="diseno" data-evento="${escapar(d.evento)}">
      <div class="timbre"><div class="mini" style="--d-fondo:${d.fondo};--d-tinta:${d.tinta};--d-acento:${d.acento}">
        <p class="m-et">${escapar(d.etiqueta)}</p>
        <p class="m-nom">${escapar(d.nombres)}</p>
        <p class="m-fecha">${d.fecha}</p>
        <p class="m-lugar">${escapar(d.lugar)}</p>
        <span class="m-btn">Confirmar asistencia</span>
      </div></div>
      <div class="diseno-info"><b>${d.nombre}</b><span>${d.evento}</span></div>
      <div class="diseno-acciones">
        ${d.demo ? `<a class="btn btn-borde" href="${d.demo}">Ver ejemplo</a>` : ''}
        <a class="btn btn-rosa" href="/pedido/?diseno=${d.id}">Elegir</a>
      </div>
    </article>`).join('');

  const filtro = $('#filtro-disenos');
  const eventos = ['Todos', ...new Set(DISENOS.map((d) => d.evento))];
  filtro.innerHTML = eventos.map((e, i) =>
    `<button type="button" class="chip" role="radio" aria-checked="${i === 0}" data-evento="${escapar(e)}">${e}</button>`).join('');
  filtro.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    filtro.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-checked', String(c === b)));
    const cambiar = () => $$('.diseno', g).forEach((el) => {
      el.hidden = b.dataset.evento !== 'Todos' && el.dataset.evento !== b.dataset.evento;
    });
    if (document.startViewTransition && !reducido) document.startViewTransition(cambiar); else cambiar();
  });
}

function encabezado() {
  const h = $('.encabezado');
  if (!h) return;
  const f = () => h.classList.toggle('con-borde', scrollY > 8);
  addEventListener('scroll', f, { passive: true });
  f();
}

aplicarConfig();
pintarPaquetes();
galeria();
activarWhatsApp();
aplicarDominio();
portada();
ejemplo();
encabezado();
$$('[data-anio]').forEach((el) => (el.textContent = new Date().getFullYear()));

export { activarWhatsApp, icono, $, $$ };
