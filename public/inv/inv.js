// Darby Invita · motor de invitaciones.
// Lee los datos de <script type="application/json" id="datos"> y arma la invitación completa.
// Enlace por familia: ?invitado=Familia%20Pérez&pases=4&mesa=7

const $ = (s, el = document) => el.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const D = JSON.parse($('#datos').textContent);
const q = new URLSearchParams(location.search);
const invitado = (q.get('invitado') || '').slice(0, 60);
const pases = Math.min(20, Math.max(0, parseInt(q.get('pases'), 10) || 0));
const mesa = (q.get('mesa') || '').slice(0, 10);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ZONA = D.zona || 'America/Mexico_City';

/* ---------- Ilustraciones de línea (todas propias) ---------- */
const T = (d) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONOS = {
  anillos: T('<circle cx="18" cy="29" r="10"/><circle cx="30" cy="29" r="10"/><path d="M14 13l4-5 4 5-4 4z"/>'),
  iglesia: T('<path d="M24 4v8M21 7h6M14 22l10-10 10 10M16 20v22h16V20M8 42h32M10 42V28l6-4M38 42V28l-6-4"/><path d="M21 42v-8a3 3 0 0 1 6 0v8"/>'),
  copas: T('<path d="M12 6h10l-1 9a4 4 0 0 1-8 0zM17 19v16M12 35h10M26 6h10l1 9a4 4 0 0 1-8 0zM32 19v16M27 35h10"/><path d="M22 4l3-2M26 4l-1-3"/>'),
  cena: T('<circle cx="24" cy="26" r="12"/><circle cx="24" cy="26" r="7"/><path d="M6 10v8a3 3 0 0 0 3 3v19M6 10v6M12 10v8a3 3 0 0 1-3 3M42 10c-3 2-4 6-4 11h4v19"/>'),
  baile: T('<path d="M8 40c6-2 8-10 6-18M14 22c4-2 10-2 12 2M40 40c-6-2-8-10-6-18M34 22c-4-2-10-2-12 2"/><circle cx="16" cy="12" r="4"/><circle cx="32" cy="12" r="4"/><path d="M24 30v10"/>'),
  pastel: T('<path d="M10 40V26h28v14zM14 26v-7h20v7M6 40h36M24 19v-6M22 9c0-2 2-4 2-4s2 2 2 4a2 2 0 0 1-4 0z"/><path d="M10 32c4 3 6-3 10 0s6 3 10 0 6-3 8 0"/>'),
  corona: T('<path d="M8 34l-3-18 10 8 9-14 9 14 10-8-3 18zM8 40h32"/><circle cx="24" cy="28" r="2"/>'),
  zapatilla: T('<path d="M6 34c0-4 4-6 8-6l10-12c4-4 10-4 14 0l4 4-6 2-6 8c-2 4-6 6-10 6H8"/><path d="M38 20v20"/>'),
  paloma: T('<path d="M6 26c8 0 12-4 16-10 2 6 0 12-4 16M22 16c2-6 8-10 14-8-2 2-4 4-4 8 4 0 8 2 10 6-8 4-18 6-26 2"/><circle cx="33" cy="12" r=".8" fill="currentColor"/>'),
  vela: T('<path d="M18 18h12v24H18zM24 18v-4M24 6c-2 3-3 5-1 7s3-1 1-7z"/><path d="M12 42h24"/>'),
  corazon: T('<path d="M24 40S8 30 8 18a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 12-16 22-16 22z"/>'),
  avion: T('<path d="M4 26l40-14-12 28-8-10zM24 30l20-18"/>'),
  casa: T('<path d="M8 22L24 8l16 14M12 20v20h24V20M20 40V28h8v12"/>'),
  foto: T('<rect x="6" y="12" width="36" height="26" rx="3"/><circle cx="24" cy="25" r="7"/><path d="M16 12l3-4h10l3 4"/>'),
  mariposa: T('<path d="M24 14v24M24 18c-4-8-16-12-18-4s6 12 18 8M24 18c4-8 16-12 18-4s-6 12-18 8M24 24c-4 2-14 6-12 12s10-2 12-8M24 24c4 2 14 6 12 12s-10-2-12-8M22 10l2 4 2-4"/>'),
  nube: T('<path d="M14 34h22a8 8 0 0 0 0-16 11 11 0 0 0-21-2 8 8 0 0 0-1 18z"/>'),
  estrella: T('<path d="M24 6l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z"/>'),
  regalo: T('<rect x="8" y="18" width="32" height="22"/><path d="M6 12h36v6H6zM24 12v28M24 12c-6 0-10-2-10-5s4-3 10 5c6-8 10-8 10-5s-4 5-10 5"/>'),
  hotel: T('<path d="M6 38V12M6 28h36v10M6 22h12v6M18 22h18a6 6 0 0 1 6 6"/><circle cx="12" cy="18" r="3"/>'),
  sobre: T('<rect x="6" y="12" width="36" height="24"/><path d="M6 12l18 14 18-14"/>'),
  biberon: T('<path d="M18 16h12v22a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4zM20 16v-4h8v4M22 12l2-6 2 6M18 24h6M18 30h6"/>'),
  cruz: T('<path d="M24 6v36M14 16h20"/>'),
};
const UI = {
  abajo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  externo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
  nota: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
  silencio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"/></svg>',
};
const ADORNO = '<svg class="adorno" viewBox="0 0 120 34" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M4 17h40M76 17h40"/><path d="M60 5c-6 6-6 18 0 24 6-6 6-18 0-24z"/><path d="M60 17c-6-8-14-8-16 0 2 8 10 8 16 0zM60 17c6-8 14-8 16 0-2 8-10 8-16 0z"/></svg>';

/* ---------- Fechas ---------- */
const fecha = new Date(D.fecha);
const fmt = (opts) => new Intl.DateTimeFormat('es-MX', { timeZone: ZONA, ...opts }).format(fecha);
const fechaLarga = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const nombreCorto = Array.isArray(D.nombres) ? D.nombres.join(' & ') : D.nombres;
const iniciales = Array.isArray(D.nombres) ? D.nombres.map((n) => n[0]).join('') : D.nombres[0];

/* ---------- Secciones ---------- */
const S = {};

S.sobre = () => `
  <div class="sobre" id="sobre" role="dialog" aria-label="Invitación cerrada">
    <div>
      <div class="sobre-caja">
        <div class="sobre-cuerpo"></div>
        <div class="sobre-solapa"></div>
        <div class="sobre-sello"><span>${esc(iniciales)}</span></div>
        ${invitado ? `<p class="sobre-para">Para ${esc(invitado)}</p>` : ''}
      </div>
      <div class="sobre-texto">
        <p>${esc(D.sobre || 'Tienes una invitación')}</p>
        <button class="boton" id="abrir" type="button">Abrir invitación</button>
      </div>
    </div>
  </div>`;

S.portada = () => `
  <header class="portada" id="inicio">
    <div class="marco" aria-hidden="true"></div>
    ${ADORNO}
    <p class="etiqueta">${esc(D.etiqueta)}</p>
    <h1 class="nombres">${Array.isArray(D.nombres)
      ? `${esc(D.nombres[0])}<span class="y">&amp;</span>${esc(D.nombres[1])}` : esc(D.nombres)}</h1>
    ${D.subtitulo ? `<p class="sub" style="margin-inline:auto">${esc(D.subtitulo)}</p>` : ''}
    <p class="fecha-larga">${esc(cap(fechaLarga))}</p>
    <p class="ciudad">${esc(D.ciudad)}</p>
    <a class="bajar" href="#cuenta">Desliza ${UI.abajo}</a>
  </header>`;

S.pase = () => !invitado ? '' : `
  <section class="pase-personal aparece" aria-label="Tu invitación">
    <p>Esta invitación es para</p>
    <b>${esc(invitado)}</b>
    ${pases ? `<span class="lugares">Reservamos ${pases} ${pases === 1 ? 'lugar' : 'lugares'} para ustedes</span>` : ''}
    ${mesa ? `<p style="margin-top:8px">Mesa ${esc(mesa)}</p>` : ''}
  </section>`;

S.cita = () => !D.cita ? '' : `
  <section class="bloque cita aparece">
    <blockquote>${esc(D.cita.texto)}${D.cita.autor ? `<cite>${esc(D.cita.autor)}</cite>` : ''}</blockquote>
  </section>`;

S.cuenta = () => `
  <section class="bloque aparece" id="cuenta">
    <h2>${esc(D.textos?.cuenta || 'Faltan')}</h2>
    <div class="cuenta" role="timer" aria-live="off">
      <div><b data-c="d">0</b><small>días</small></div>
      <div><b data-c="h">0</b><small>horas</small></div>
      <div><b data-c="m">0</b><small>min</small></div>
      <div><b data-c="s">0</b><small>seg</small></div>
    </div>
    <div class="fila-botones">
      <a class="boton claro" id="cal-google" target="_blank" rel="noopener">Guardar en Google Calendar</a>
      <button class="boton claro" id="cal-ics" type="button">Guardar en iPhone</button>
    </div>
  </section>`;

S.historia = () => !D.historia ? '' : `
  <section class="bloque aparece">
    <h2>${esc(D.textos?.historia || 'Nuestra historia')}</h2>
    <ol class="historia">${D.historia.map((h) => `
      <li><span class="punto">${ICONOS[h.icono] || ICONOS.corazon}</span>
      <div><small>${esc(h.cuando)}</small><h3>${esc(h.titulo)}</h3><p>${esc(h.texto)}</p></div></li>`).join('')}
    </ol>
  </section>`;

S.familia = () => !D.familia ? '' : `
  <section class="bloque aparece">
    ${ICONOS[D.iconoFamilia] ? `<div class="ilus">${ICONOS[D.iconoFamilia]}</div>` : ''}
    <h2>${esc(D.textos?.familia || 'Con la bendición de')}</h2>
    <div class="familia">${D.familia.map((f) => `
      <div><h3>${esc(f.titulo)}</h3><p>${f.nombres.map(esc).join('<br>')}</p>
      ${f.nota ? `<p class="en-memoria">${esc(f.nota)}</p>` : ''}</div>`).join('')}
    </div>
  </section>`;

S.itinerario = () => !D.itinerario ? '' : `
  <section class="bloque aparece">
    <h2>Itinerario</h2>
    <ol class="itinerario">${D.itinerario.map((i) => `
      <li><time>${esc(i.hora)}</time>${ICONOS[i.icono] || ICONOS.estrella}<div><h3>${esc(i.titulo)}</h3>${i.lugar ? `<span>${esc(i.lugar)}</span>` : ''}</div></li>`).join('')}
    </ol>
  </section>`;

S.lugares = () => !D.lugares ? '' : `
  <section class="bloque aparece">
    <h2>${D.lugares.length > 1 ? 'Dónde' : 'Dónde será'}</h2>
    <div class="lugares-lista">${D.lugares.map((l) => {
      const consulta = encodeURIComponent(l.consulta || `${l.nombre}, ${l.direccion}`);
      return `
      <article class="lugar">
        <div class="lugar-mapa"><iframe title="Mapa de ${esc(l.nombre)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
          data-src="https://maps.google.com/maps?q=${consulta}&z=15&output=embed"></iframe></div>
        <div class="lugar-info">
          <small>${esc(l.titulo)} · ${esc(l.hora)}</small>
          <h3>${esc(l.nombre)}</h3>
          <p>${esc(l.direccion)}</p>
          <div class="fila-botones">
            <a class="boton" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${consulta}">Google Maps</a>
            <a class="boton claro" target="_blank" rel="noopener" href="https://waze.com/ul?q=${consulta}&navigate=yes">Waze</a>
          </div>
        </div>
      </article>`;
    }).join('')}</div>
  </section>`;

S.vestimenta = () => !D.vestimenta ? '' : `
  <section class="bloque aparece">
    <div class="ilus">${ICONOS[D.vestimenta.icono] || ICONOS.estrella}</div>
    <h2>Código de vestimenta</h2>
    <p class="codigo">${esc(D.vestimenta.codigo)}</p>
    <p class="sub">${esc(D.vestimenta.texto)}</p>
    ${D.vestimenta.sugeridos ? `<p class="muestras-titulo">Colores sugeridos</p><div class="muestras">${D.vestimenta.sugeridos.map((c) => `<span style="background:${esc(c)}"></span>`).join('')}</div>` : ''}
    ${D.vestimenta.evitar ? `<p class="muestras-titulo">${esc(D.vestimenta.evitarTexto || 'Te pedimos evitar')}</p><div class="muestras evitar">${D.vestimenta.evitar.map((c) => `<span style="background:${esc(c)}"></span>`).join('')}</div>` : ''}
  </section>`;

S.galeria = () => !D.galeria ? '' : `
  <section class="bloque aparece">
    <h2>${esc(D.textos?.galeria || 'Galería')}</h2>
    <div class="galeria">${D.galeria.map((g) => g.foto
      ? `<figure><img src="${esc(g.foto)}" alt="${esc(g.texto)}" loading="lazy" style="width:100%;height:100%;object-fit:cover"><figcaption>${esc(g.texto)}</figcaption></figure>`
      : `<figure>${ICONOS[g.icono] || ICONOS.foto}<figcaption>${esc(g.texto)}</figcaption></figure>`).join('')}
    </div>
    ${D.galeria.some((g) => !g.foto) ? '<p class="nota-fotos">Invitación de ejemplo: en la tuya aquí van tus fotos.</p>' : ''}
  </section>`;

S.regalos = () => !D.regalos ? '' : `
  <section class="bloque aparece">
    <div class="ilus">${ICONOS.regalo}</div>
    <h2>Mesa de regalos</h2>
    <p class="sub">${esc(D.regalos.texto)}</p>
    <div class="mesas">${(D.regalos.mesas || []).map((m) => `
      <a class="mesa" href="${esc(m.url)}" target="_blank" rel="noopener"><div><b>${esc(m.nombre)}</b><span>${esc(m.detalle)}</span></div>${UI.externo}</a>`).join('')}
    </div>
    ${D.regalos.banco ? `<div class="banco"><h3>Transferencia</h3><dl>
      <div><dt>Banco</dt><dd>${esc(D.regalos.banco.banco)}</dd></div>
      <div><dt>Titular</dt><dd>${esc(D.regalos.banco.titular)}</dd></div>
      <div><dt>CLABE</dt><dd>${esc(D.regalos.banco.clabe)} <button class="copiar" type="button" data-copiar="${esc(D.regalos.banco.clabe.replace(/\s/g, ''))}">Copiar</button></dd></div>
    </dl></div>` : ''}
    ${D.regalos.efectivo ? `<p class="sobre-efectivo">${esc(D.regalos.efectivo)}</p>` : ''}
  </section>`;

S.hospedaje = () => !D.hospedaje ? '' : `
  <section class="bloque aparece">
    <div class="ilus">${ICONOS.hotel}</div>
    <h2>Hospedaje</h2>
    <p class="sub">${esc(D.textos?.hospedaje || 'Si vienes de fuera, estos hoteles están cerca.')}</p>
    <div class="hoteles">${D.hospedaje.map((h) => `
      <div class="hotel"><h3>${esc(h.nombre)}</h3><p>${esc(h.texto)}</p>
      ${h.clave ? `<span class="clave">${esc(h.clave)}</span><br>` : ''}
      ${h.url ? `<a href="${esc(h.url)}" target="_blank" rel="noopener">Ver hotel</a>` : ''}</div>`).join('')}
    </div>
  </section>`;

S.rsvp = () => {
  const max = pases || D.rsvp?.maximo || 6;
  const limite = D.rsvp?.limite ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', timeZone: ZONA }).format(new Date(D.rsvp.limite)) : '';
  return `
  <section class="bloque rsvp" id="confirmar">
    <h2>Confirma tu asistencia</h2>
    <p class="sub">${esc(D.rsvp?.texto || 'Nos ayuda mucho saber si vienes.')}</p>
    <form id="form-rsvp" novalidate>
      <label><span>Tu nombre</span><input name="nombre" required autocomplete="name" value="${esc(invitado)}"></label>
      <fieldset><legend>¿Nos acompañas?</legend>
        <div class="opciones-si-no">
          <label><input type="radio" name="asiste" value="si" checked><span>Sí, ahí estaré</span></label>
          <label><input type="radio" name="asiste" value="no"><span>No podré ir</span></label>
        </div>
      </fieldset>
      <label id="campo-personas"><span>¿Cuántas personas? ${pases ? `(tienes ${pases} ${pases === 1 ? 'lugar' : 'lugares'})` : ''}</span>
        <select name="personas">${Array.from({ length: max }, (_, i) => `<option${i + 1 === max && pases ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label>
      ${D.rsvp?.alimentos !== false ? '<label><span>¿Alguna alergia o comida especial? (opcional)</span><input name="alimentos" placeholder="Vegetariano, sin gluten…"></label>' : ''}
      <label><span>Un mensaje para ${esc(D.rsvp?.para || nombreCorto)} (opcional)</span><textarea name="mensaje"></textarea></label>
      <p class="error" id="rsvp-error" hidden></p>
      <button class="boton" type="submit">${UI.wa} Confirmar por WhatsApp</button>
      ${limite ? `<p class="limite">Confirma antes del ${esc(limite)}</p>` : ''}
    </form>
    ${D.wallet ? `<div class="pase-boton"><button class="boton pase-abrir" id="ver-pase" type="button">Ver mi pase de entrada</button></div>` : ''}
  </section>`;
};

S.final = () => `
  <section class="bloque final aparece">
    ${D.hashtag ? `<p class="sub">Comparte tus fotos del día con</p><p class="hashtag">${esc(D.hashtag)}</p>` : ''}
    <p class="sub" style="margin-top:34px">${esc(D.despedida || '¡Te esperamos!')}</p>
    <p class="nombres">${esc(nombreCorto)}</p>
  </section>
  <footer class="creditos">Invitación digital hecha por <a href="/">Darby Invita</a>. ¿Quieres una así? <a href="/pedido/">Haz la tuya</a>.</footer>`;

const ORDEN = D.orden || ['portada', 'pase', 'cita', 'cuenta', 'historia', 'familia', 'itinerario', 'lugares', 'vestimenta', 'galeria', 'regalos', 'hospedaje', 'rsvp', 'final'];
document.body.insertAdjacentHTML('afterbegin', `${S.sobre()}
  <main class="invitacion">${ORDEN.map((k) => S[k]?.() || '').join('')}</main>
  ${D.musica || D.audio ? `<button class="musica" id="musica" type="button" aria-pressed="false" aria-label="Música">${UI.silencio}</button>` : ''}
  <dialog class="dialogo" id="dialogo-pase" aria-label="Pase de entrada"></dialog>
  <div class="aviso" id="aviso" role="status"></div>`);
document.title = `${nombreCorto} · ${cap(fmt({ day: 'numeric', month: 'long', year: 'numeric' }))}`;

/* ---------- Sobre ---------- */
const sobre = $('#sobre');
document.body.classList.add('cerrado');
$('#abrir').addEventListener('click', () => {
  sobre.classList.add('abierto');
  document.body.classList.remove('cerrado');
  if (D.musica || D.audio) musica.tocar();
  setTimeout(() => sobre.remove(), reducido ? 0 : 1300);
});

/* ---------- Cuenta regresiva ---------- */
function contar() {
  let r = Math.max(0, fecha - Date.now()) / 1000;
  const v = { d: Math.floor(r / 86400), h: Math.floor((r %= 86400) / 3600), m: Math.floor((r %= 3600) / 60), s: Math.floor(r % 60) };
  document.querySelectorAll('[data-c]').forEach((el) => { el.textContent = String(v[el.dataset.c]).padStart(el.dataset.c === 'd' ? 1 : 2, '0'); });
}
contar();
setInterval(contar, 1000);

/* ---------- Calendario ---------- */
const fin = new Date(fecha.getTime() + (D.duracionHoras || 7) * 3600e3);
const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const lugarPrincipal = D.lugares?.[D.lugares.length - 1];
const lugarTexto = lugarPrincipal ? `${lugarPrincipal.nombre}, ${lugarPrincipal.direccion}` : D.ciudad;
const tituloEvento = `${D.etiqueta}: ${nombreCorto}`;
const cal = $('#cal-google');
if (cal) {
  cal.href = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE', text: tituloEvento, dates: `${utc(fecha)}/${utc(fin)}`, details: location.href.split('?')[0], location: lugarTexto,
  })}`;
  $('#cal-ics').addEventListener('click', () => {
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Darby Invita//ES', 'BEGIN:VEVENT', `UID:${Date.now()}@darbyinvita.com`,
      `DTSTAMP:${utc(new Date())}`, `DTSTART:${utc(fecha)}`, `DTEND:${utc(fin)}`, `SUMMARY:${tituloEvento}`,
      `LOCATION:${lugarTexto.replace(/,/g, '\\,')}`, `URL:${location.href.split('?')[0]}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'evento.ics' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
}

/* ---------- Mapas: se cargan al acercarse ---------- */
const ioMapas = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.src = e.target.dataset.src; ioMapas.unobserve(e.target); }
}), { rootMargin: '300px' });
document.querySelectorAll('.lugar-mapa iframe').forEach((f) => ioMapas.observe(f));

/* ---------- Bloques que aparecen ---------- */
const ioAparece = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('visto'); ioAparece.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.aparece').forEach((el) => ioAparece.observe(el));

/* ---------- Copiar ---------- */
function avisar(t) {
  const a = $('#aviso');
  a.textContent = t;
  a.classList.add('ver');
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => a.classList.remove('ver'), 2200);
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copiar]');
  if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copiar); avisar('CLABE copiada'); } catch { avisar(b.dataset.copiar); }
});

/* ---------- Confirmación por WhatsApp ---------- */
const form = $('#form-rsvp');
form?.addEventListener('change', () => { $('#campo-personas').hidden = form.asiste.value === 'no'; });
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const nombre = (f.get('nombre') || '').trim();
  const err = $('#rsvp-error');
  if (!nombre) { err.hidden = false; err.textContent = 'Escribe tu nombre para que sepan quién confirma.'; form.nombre.focus(); return; }
  err.hidden = true;
  const si = f.get('asiste') === 'si';
  const lineas = si
    ? [`¡Hola! Confirmo mi asistencia: ${D.etiqueta.toLowerCase()} de ${nombreCorto}.`, `Nombre: ${nombre}`, `Personas: ${f.get('personas')}`]
    : [`¡Hola! Lamentablemente no podré acompañarlos: ${D.etiqueta.toLowerCase()} de ${nombreCorto}.`, `Nombre: ${nombre}`];
  if (si && f.get('alimentos')) lineas.push(`Alimentación: ${f.get('alimentos')}`);
  if (f.get('mensaje')) lineas.push(`Mensaje: ${f.get('mensaje')}`);
  const numero = (D.rsvp?.whatsapp || '').replace(/\D/g, '');
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(lineas.join('\n'))}`, '_blank', 'noopener');
});

/* ---------- Pase de entrada con QR ---------- */
$('#ver-pase')?.addEventListener('click', () => {
  const dlg = $('#dialogo-pase');
  const quien = invitado || 'Invitado';
  const codigo = `DARBY|${location.pathname.replace(/\//g, '')}|${quien}|${pases || 1}`;
  let qr = '';
  if (window.qrcode) { const g = window.qrcode(0, 'M'); g.addData(unescape(encodeURIComponent(codigo))); g.make(); qr = g.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  dlg.innerHTML = `
    <div class="pase">
      <div class="pase-cabeza"><b>${esc(nombreCorto)}</b><span>${esc(fmt({ day: '2-digit', month: 'short' }).toUpperCase())}</span></div>
      <div class="pase-tira">${esc(iniciales)}</div>
      <div class="pase-datos">
        <div><small>INVITADO</small><b>${esc(quien)}</b></div>
        <div><small>LUGARES</small><b>${pases || 1}</b></div>
        <div><small>HORA</small><b>${esc(fmt({ hour: '2-digit', minute: '2-digit', hour12: false }))}</b></div>
        <div><small>MESA</small><b>${esc(mesa || 'Por asignar')}</b></div>
      </div>
      <div class="pase-qr">${qr}</div>
      <p class="pase-nota">Muestra este código en la entrada. En la invitación Deluxe lo guardas en Apple Wallet o Google Wallet.</p>
    </div>
    <button class="cerrar" type="button">Cerrar</button>`;
  dlg.querySelector('.cerrar').onclick = () => dlg.close();
  dlg.showModal();
});

/* ---------- Música: cajita de música hecha en el navegador (melodía original) ---------- */
const MELODIAS = {
  // [nota MIDI, duración en tiempos]
  vals: [[76, 1], [79, 1], [84, 1], [83, 2], [79, 1], [81, 1], [79, 1], [76, 1], [74, 3], [72, 1], [76, 1], [79, 1], [81, 2], [79, 1], [77, 1], [76, 1], [74, 1], [72, 3]],
  quince: [[81, 1], [84, 1], [88, 1], [86, 2], [84, 1], [83, 1], [84, 1], [86, 1], [79, 3], [77, 1], [81, 1], [84, 1], [83, 2], [81, 1], [79, 1], [77, 1], [76, 1], [77, 3]],
  cuna: [[72, 2], [76, 1], [79, 2], [76, 1], [77, 2], [74, 1], [72, 3], [74, 2], [77, 1], [81, 2], [79, 1], [76, 2], [74, 1], [72, 3]],
};
const BAJOS = { vals: [48, 43, 45, 41], quince: [53, 48, 50, 43], cuna: [48, 41, 43, 48] };
const musica = {
  ctx: null, sonando: false, timer: 0, i: 0, t: 0,
  nota(m, cuando, dur, vol) {
    const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    g.gain.setValueAtTime(0, cuando); g.gain.linearRampToValueAtTime(vol, cuando + .01); g.gain.exponentialRampToValueAtTime(.0001, cuando + dur);
    o.connect(g).connect(this.ctx.destination); o.start(cuando); o.stop(cuando + dur + .05);
  },
  programar() {
    const mel = MELODIAS[D.musica] || MELODIAS.vals; const bajos = BAJOS[D.musica] || BAJOS.vals; const tiempo = .42;
    while (this.t < this.ctx.currentTime + .6) {
      const [n, d] = mel[this.i % mel.length];
      this.nota(n, this.t, 1.6, .12);
      if (this.i % 3 === 0) this.nota(bajos[Math.floor(this.i / 3) % bajos.length], this.t, 2.2, .06);
      this.t += d * tiempo; this.i++;
    }
  },
  tocar() {
    if (D.audio) {
      this.audio ||= Object.assign(new Audio(D.audio), { loop: true });
      this.audio.play().catch(() => {}); this.sonando = true;
      const b = $('#musica'); b.setAttribute('aria-pressed', 'true'); b.innerHTML = UI.nota; return;
    }
    try {
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      this.ctx.resume(); this.t = this.ctx.currentTime + .1; this.sonando = true;
      this.timer = setInterval(() => this.programar(), 200); this.programar();
      const b = $('#musica'); b.setAttribute('aria-pressed', 'true'); b.innerHTML = UI.nota;
    } catch { /* sin audio */ }
  },
  parar() {
    clearInterval(this.timer); this.sonando = false; this.ctx?.suspend(); this.audio?.pause();
    const b = $('#musica'); b.setAttribute('aria-pressed', 'false'); b.innerHTML = UI.silencio;
  },
};
$('#musica')?.addEventListener('click', () => (musica.sonando ? musica.parar() : musica.tocar()));
document.addEventListener('visibilitychange', () => { if (document.hidden && musica.sonando) musica.parar(); });
