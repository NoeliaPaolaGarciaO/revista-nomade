// =============================================
// NÓMADE · js/app.js
// =============================================

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const h = (tag, cls, txt) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, txt ? { textContent: txt } : {});
const iniciales = (n = '') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join('');
const filas = (el, attr) => el.getAttribute(attr).trim().split('\n').map((l) => l.split('|').map((s) => s.trim()));

/* ───────── 0. RENDER COMPACTO DE LISTAS ───────── */
$$('[data-datos]').forEach((ul) => filas(ul, 'data-datos').forEach((p) => {
  if (p.at(0)) ul.append(Object.assign(h('li'), { innerHTML: `<span class="dato-titulo">${p.at(0)}</span><p>${p.at(1) ?? ''}</p>` }));
}));

$$('[data-tarjetas]').forEach((ul) => filas(ul, 'data-tarjetas').forEach((p) => {
  if (!p.at(2)) return;
  const li = h('li', 'tarjeta');
  li.innerHTML = `<div class="tarjeta-foto"><img class="tarjeta-img" src="${p.at(0)}" alt="${p.at(2)}"></div>
    <div class="tarjeta-cuerpo"><span class="tarjeta-pais">${p.at(1)}</span><h3>${p.at(2)}</h3><p>${p.at(3)}</p>
    ${p.at(4) ? `<div class="tarjeta-pie"><a class="enlace" href="${p.at(4)}">Leer artículo →</a></div>` : ''}</div>`;
  ul.append(li);
}));

$$('[data-platos]').forEach((ul) => filas(ul, 'data-platos').forEach((p) => {
  if (!p.at(2)) return;
  const li = h('li', 'plato');
  li.innerHTML = `
    <div class="plato-foto"><img class="plato-img" src="${p.at(0)}" alt="${p.at(2)}"></div>
    <div class="plato-cuerpo">
      <div class="plato-cabecera"><span class="plato-pais">${p.at(1)}</span><h3>${p.at(2)}</h3></div>
      <p class="plato-desc">${p.at(3)}</p>
    </div>`;
  ul.append(li);
}));

$$('[data-check]').forEach((ul) => filas(ul, 'data-check').forEach((p) => {
  if (p.at(0)) ul.append(Object.assign(h('li'), { innerHTML: `<label><input type="checkbox" id="${p.at(0)}"><span>${p.at(1)}</span></label>` }));
}));

$$('[data-frases]').forEach((tb) => filas(tb, 'data-frases').forEach((c) => {
  if (c.at(0)) { const tr = h('tr'); c.forEach((txt) => tr.append(h('td', '', txt))); tb.append(tr); }
}));

/* ───────── 1. MARCA ───────── */
/* ───────── 1. MARCA Y CONTENIDO DINÁMICO ───────── */
(() => {
  const cfg = window.NOMADE_CONFIG || window.CONFIG_REVISTA || {};
  const { revista = {}, agencia = {}, minorista = {} } = cfg;
  const esUrl = (u) => /^https?:\/\//i.test(u ?? '');
  const enlace = (txt, href, cls) => Object.assign(h('a', cls, txt), { href }, esUrl(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
  const solo = (t) => String(t).replace(/[^\d+]/g, '');

  // Leer parámetros de URL directamente (?demo=1&agencia=...&color=...&acento=...)
  const urlParams = new URLSearchParams(location.search);
  if (urlParams.has('demo') || urlParams.has('agencia')) {
    const nom = urlParams.get('agencia') || 'Tu Agencia de Viajes';
    const col = urlParams.get('color');
    const ac = urlParams.get('acento');
    minorista.nombre = nom;
    revista.agenciaTapa = nom;
    minorista.rotulo = 'Vista previa · Tu agencia';
    minorista.lema = 'Así verán tus pasajeros tu revista personalizada cada mes.';
    minorista.logo = '';

    const brillo = (hex) => {
      const c = hex.replace('#', '');
      const r = parseInt(c.substr(0, 2), 16);
      const g = parseInt(c.substr(2, 2), 16);
      const b = parseInt(c.substr(4, 2), 16);
      return (r * 299 + g * 587 + b * 114) / 1000;
    };

    if (col) {
      const claro = brillo(col) > 155;
      cfg.tema['--color-primario'] = col;
      cfg.tema['--color-acento-texto'] = claro ? '#1B2349' : col;
      document.documentElement.style.setProperty('--texto-sobre-primario', claro ? '#1B2349' : '#ffffff');
      document.documentElement.style.setProperty('--borde-primario', brillo(col) > 235 ? '1.5px solid #1B2349' : '0');
    }
    if (ac) {
      const claroAc = brillo(ac) > 155;
      const muyOscuroAc = brillo(ac) < 60;
      cfg.tema['--color-acento'] = ac;
      cfg.tema['--color-secundario'] = ac;
      document.documentElement.style.setProperty('--texto-sobre-secundario', claroAc ? '#1B2349' : '#ffffff');
      document.documentElement.style.setProperty('--acento-sobre-oscuro', muyOscuroAc ? '#ffffff' : ac);
    }
  }

  // Aplicar paleta de colores (base, cliente ?c=... o modo ?demo=1)
  Object.entries(cfg.tema ?? {}).forEach(([clave, valor]) => {
    if (clave.startsWith('--') && valor) {
      document.documentElement.style.setProperty(clave, valor);
    }
  });

  // 1. Logos (Noelia García y Horizonte Viajes / Agencia Demo)
  $$('[data-logo]').forEach((caja) => {
    caja.classList.toggle('insignia--oscura', agencia.logoFondo === 'oscuro');
    const fallback = () => caja.replaceChildren(h('span', 'insignia-iniciales', iniciales(agencia.nombre) || 'NG'));
    if (!agencia.logo) return fallback();
    const img = Object.assign(new Image(), { alt: agencia.nombre || 'Editorial', src: agencia.logo });
    img.addEventListener('error', fallback, { once: true });
    caja.replaceChildren(img);
  });

  $$('[data-logo-minorista]').forEach((caja) => {
    const nombreMin = minorista.nombre || revista.agenciaTapa || 'HV';
    const fallback = () => caja.replaceChildren(h('span', 'insignia-iniciales', iniciales(nombreMin)));
    if (!minorista.logo) return fallback();
    const img = Object.assign(new Image(), { alt: nombreMin, src: minorista.logo });
    img.addEventListener('error', fallback, { once: true });
    caja.replaceChildren(img);
  });

  // 2. Contactos en Contratapa (Horizonte Viajes + Noelia García)
  const armarContacto = (listaEl, datos) => {
    if (!listaEl) return;
    const filasContacto = datos.filter((x) => x.at(1));
    listaEl.replaceChildren(...filasContacto.map((x) => {
      const li = h('li');
      li.append(h('span', 'contacto-etiqueta', x.at(0)), x.at(2) ? enlace(x.at(1), x.at(2)) : h('span', '', x.at(1)));
      return li;
    }));
    listaEl.hidden = !filasContacto.length;
  };

  armarContacto($('#contacto-minorista'), [
    ['WhatsApp', minorista.whatsapp, minorista.whatsapp && 'https://wa.me' + solo(minorista.whatsapp).replace('+', '')],
    ['Email', minorista.email, minorista.email && 'mailto:' + minorista.email],
    ['Dirección', minorista.direccion, '']
  ]);

  armarContacto($('#contacto'), [
    ['WhatsApp', agencia.whatsapp, agencia.whatsapp && 'https://wa.me' + solo(agencia.whatsapp).replace('+', '')],
    ['Email', agencia.email, agencia.email && 'mailto:' + agencia.email],
    ['Web', agencia.web?.replace(/^https?:\/\//i, ''), esUrl(agencia.web) && agencia.web]
  ]);

  const redes = $('#redes');
  if (redes) {
    (agencia.redes ?? []).filter((r) => r.nombre && esUrl(r.url)).forEach((r) => redes.append(enlace(r.nombre, r.url)));
    redes.hidden = !redes.children.length;
  }

  const tarjeta = ({ foto, pais, titulo: t, texto, fecha, consulta, cita }) => {
    const min = h('div', 'tarjeta-foto');
    if (foto) min.append(Object.assign(h('img', 'tarjeta-img'), { alt: t, src: foto }));
    else if (cita) min.append(h('span', 'insignia-iniciales', iniciales(t)));
    const cuerpo = h('div', 'tarjeta-cuerpo');
    if (pais) cuerpo.append(h('span', 'tarjeta-pais', pais));
    cuerpo.append(h('h3', '', t));
    if (texto) cuerpo.append(h('p', '', texto));
    if (consulta) {
      const pie = h('div', 'tarjeta-pie');
      if (fecha) pie.append(h('span', 'tarjeta-fecha', fecha));
      const btn = Object.assign(h('a', 'boton', 'Consultar'), { href: '#' });
      btn.dataset.consultar = consulta;
      pie.append(btn);
      cuerpo.append(pie);
    }
    const li = h('li', cita ? 'tarjeta tarjeta--cita' : 'tarjeta');
    li.append(min, cuerpo);
    return li;
  };

  const quitar = (n) => $$(`[data-requiere="${n}"]`).forEach((el) => el.remove());

  const operadores = (cfg.operadores ?? []).filter((op) => op?.logo).slice(0, 9);
  const grillaOp = $('#operadores-lista');
  if (grillaOp) {
    if (!operadores.length) {
      grillaOp.replaceWith(Object.assign(h('div', 'aviso'), {
        innerHTML: '<strong>Espacio reservado para operadores mayoristas y aliados.</strong><br>¿Querés que tu marca llegue a agencias minoristas y viajeros de todo el país? Contactanos en la contratapa.'
      }));
    } else {
      operadores.forEach((op) => {
        const li = h('li', 'operador-item');
        const caja = h('div', 'operador-caja');
        const img = Object.assign(new Image(), { src: op.logo, alt: op.nombre || 'Operador aliado' });
        img.addEventListener('error', () => li.remove(), { once: true });
        caja.append(img);

        if (esUrl(op.web)) {
          const a = Object.assign(h('a', 'operador-link'), { href: op.web, target: '_blank', rel: 'noopener noreferrer', title: op.nombre || '' });
          a.append(caja);
          li.append(a);
        } else {
          li.append(caja);
        }
        grillaOp.append(li);
      });
    }
  }

  const ofertasOp = (cfg.ofertasOperadores ?? []).filter((o) => o?.titulo).slice(0, 3);
  const listaOfertasOp = $('#ofertas-operadores-lista');
  if (listaOfertasOp) {
    if (!ofertasOp.length) {
      listaOfertasOp.replaceWith(Object.assign(h('div', 'aviso'), {
        innerHTML: '<strong>Espacio para salidas destacadas de operadores.</strong><br>Publicá tus paquetes grupales y promociones con consulta directa al WhatsApp de cada agencia.'
      }));
    } else {
      ofertasOp.forEach((o) =>
        listaOfertasOp.append(tarjeta({ ...o, consulta: o.fecha ? `${o.titulo} (${o.fecha})` : o.titulo }))
      );
    }
  }

  const salidas = (cfg.salidas ?? []).filter((s) => s?.titulo).slice(0, 3);
  const listaSalidas = $('#salidas-lista');
  if (!salidas.length) {
    quitar('salidas');
  } else if (listaSalidas) {
    salidas.forEach((s) =>
      listaSalidas.append(tarjeta({ ...s, consulta: s.fecha ? `${s.titulo} (${s.fecha})` : s.titulo }))
    );
  }

  const viajeros = (cfg.viajeros ?? []).filter((v) => v?.nombre && v?.frase).slice(0, 3);
  if (!viajeros.length) quitar('viajeros');
  else viajeros.forEach((v) => $('#viajeros-lista')?.append(tarjeta({ foto: v.foto, pais: v.destino, titulo: v.nombre, texto: v.frase, cita: true })));

  const cajaVenta = $('#venta');
  if (cfg.venta?.planes?.length && cajaVenta) {
    const ul = h('ul', 'planes');
    cfg.venta.planes.forEach((plan) => {
      const li = h('li', 'plan');
      const btn = Object.assign(h('a', 'boton', 'Consultar'), { href: '#' });
      btn.dataset.consultar = `${revista.nombre ?? 'Revista'} · plan ${plan.nombre}`;
      li.append(h('strong', '', plan.nombre), h('span', '', plan.texto), plan.precio ? h('b', '', plan.precio) : '', btn);
      ul.append(li);
    });
    cajaVenta.append(h('h3', '', cfg.venta.titulo), h('p', '', cfg.venta.texto), ul);
    cajaVenta.hidden = false;
  }

  const selloTapa = $('[data-sello-tapa]');
  if (selloTapa) {
    if (revista.selloTapa) selloTapa.src = revista.selloTapa;
    else selloTapa.remove();
  }

  const redUrl = (agencia.redes ?? []).find((r) => esUrl(r.url))?.url ?? '';
  $$('[data-consultar]').forEach((b) => {
    const asunto = b.dataset.consultar || 'una propuesta de la revista';
    const msg = encodeURIComponent(`Hola! Te consulto desde la revista digital por: ${asunto}`);
    const waDestino = minorista.whatsapp || agencia.whatsapp || '';
    const dig = String(waDestino).replace(/\D/g, '');
    const href = dig
      ? `https://wa.me${dig}?text=${msg}`
      : agencia.email
        ? 'mailto:' + agencia.email + '?subject=' + encodeURIComponent(asunto) + '&body=' + msg
        : esUrl(agencia.web) ? agencia.web : redUrl;
    if (!href) {
      b.hidden = true;
      return;
    }
    b.href = href;
    b.target = '_blank';
    b.rel = 'noopener noreferrer';
    b.addEventListener('click', (e) => e.stopPropagation());
  });
})();

/* ───────── 2. LIBRO (FLIPBOOK) ───────── */
class Flipbook {
constructor(contenedor, onCambio) {
this.contenedor = contenedor;
this.onCambio = onCambio;
this.indice = 0;
this.ocupado = false;
this.pendiente = null;
this.temporizador = null;
this.paginas = this.armar();
this.hojas = Array.from(contenedor.querySelectorAll('.hoja'));
}
get total() {
return this.hojas.length;
}
get izq() {
return this.indice > 0 ? this.paginas.at(2 * this.indice - 1) : null;
}
get der() {
return this.indice < this.total ? this.paginas.at(2 * this.indice) : null;
}
get etiqueta() {
return this.izq?.dataset.etiqueta ?? this.der?.dataset.etiqueta ?? '';
}
get id() {
return this.izq?.id || this.der?.id || '';
}
aperturaDeId(id) {
const p = id ? this.paginas.findIndex((pg) => pg.id === id) : -1;
return p === -1 ? -1 : Math.ceil(p / 2);
}
ir(n, animar = true) {
if (n < 0 || n > this.total) return;
if (this.ocupado) {
this.pendiente = n;
return;
}
if (n === this.indice && animar) return;
const previo = this.indice;
this.indice = n;
this.render(previo, animar);
}
armar() {
const paginas = Array.from(this.contenedor.querySelectorAll(':scope > .pagina'));
if (paginas.length % 2) {
const relleno = h('article', 'pagina pagina--papel-alt pagina--sin-folio');
relleno.setAttribute('aria-hidden', 'true');
paginas.push(relleno);
}
const hojas = [];
for (let i = 0; i < paginas.length; i += 2) {
const hoja = h('div', 'hoja');
const [frente, dorso] = [paginas.at(i), paginas.at(i + 1)];
frente.classList.add('pagina--frente');
dorso.classList.add('pagina--dorso');
frente.prepend(h('span', 'lomo'));
dorso.prepend(h('span', 'lomo'));
hoja.append(frente, dorso);
hojas.push(hoja);
}
this.contenedor.replaceChildren(...hojas);
return paginas;
}
render(previo, animar) {
clearTimeout(this.temporizador);
this.contenedor.classList.toggle('sin-animacion', !animar);
const total = this.total;
const movidas = Math.abs(this.indice - previo);
this.hojas.forEach((hoja, i) => {
const volteada = i < this.indice;
const viajando = animar && (volteada ? i >= previo : i < previo);
hoja.classList.toggle('volteada', volteada);
hoja.style.zIndex = viajando ? total * 2 + (volteada ? i : total - i) : volteada ? i + 1 : total - i;
});
this.contenedor.dataset.estado = this.indice === 0 ? 'portada' : this.indice === total ? 'contratapa' : 'abierto';
this.onCambio?.(this);
if (!animar || !movidas) {
this.ocupado = false;
return;
}
this.ocupado = true;
this.temporizador = setTimeout(() => {
this.ocupado = false;
const sig = this.pendiente;
this.pendiente = null;
if (sig !== null && sig !== this.indice) this.ir(sig);
}, 760);
}
}
const elFlipbook = $('#flipbook');
const fb = new Flipbook(elFlipbook, (libro) => {
const total = libro.total;
const idx = libro.indice;
if ($('#indice-rapido')) $('#indice-rapido').textContent = libro.etiqueta || 'Tapa';
if ($('#btn-prev')) $('#btn-prev').disabled = idx === 0;
if ($('#btn-next')) $('#btn-next').disabled = idx >= total;
if (libro.id && location.hash !== '#' + libro.id) history.replaceState(null, '', '#' + libro.id);
});
$('#btn-prev')?.addEventListener('click', () => fb.ir(fb.indice - 1));
$('#btn-next')?.addEventListener('click', () => fb.ir(fb.indice + 1));
elFlipbook.addEventListener('click', (e) => {
if (e.target.closest('a, button, input, label, select')) return;
const rect = elFlipbook.getBoundingClientRect();
const x = e.clientX - rect.left;
if (x < rect.width * 0.3) fb.ir(fb.indice - 1);
else if (x > rect.width * 0.7) fb.ir(fb.indice + 1);
});
document.addEventListener('keydown', (e) => {
if (e.target.matches('input, textarea, select')) return;
if (e.key === 'ArrowRight' || e.key === 'PageDown') fb.ir(fb.indice + 1);
if (e.key === 'ArrowLeft' || e.key === 'PageUp') fb.ir(fb.indice - 1);
});
document.addEventListener('click', (e) => {
const enlace = e.target.closest('a[href^="#"]');
if (!enlace) return;
const id = enlace.getAttribute('href').slice(1);
const apertura = fb.aperturaDeId(id);
if (apertura !== -1) {
e.preventDefault();
fb.ir(apertura);
}
});
let toqueX = 0;
elFlipbook.addEventListener('touchstart', (e) => { toqueX = e.changedTouches[0].clientX; }, { passive: true });
elFlipbook.addEventListener('touchend', (e) => {
const diff = e.changedTouches[0].clientX - toqueX;
if (Math.abs(diff) > 40) diff < 0 ? fb.ir(fb.indice + 1) : fb.ir(fb.indice - 1);
}, { passive: true });
const idHash = location.hash.slice(1);
const aperturaInicial = fb.aperturaDeId(idHash);
fb.ir(aperturaInicial > 0 ? aperturaInicial : 0, false);
elFlipbook.classList.add('listo');
/* ───────── 3. NÚMEROS EN EL ÍNDICE ───────── */
$$('[data-folio-de]').forEach((el) => {
const i = fb.paginas.findIndex((p) => p.id === el.dataset.folioDe);
el.textContent = i === -1 ? '' : String(i + 1).padStart(2, '0');
});
/* ───────── 4. LISTA DE VERIFICACIÓN, FOTOS ROTAS Y PWA ───────── */
const casillas = Array.from($$('.checklist input[type="checkbox"]'));
const contarListas = () => {
if ($('#checklist-progreso')) {
$('#checklist-progreso').textContent = casillas.filter((c) => c.checked).length + ' de ' + casillas.length + ' listas';
}
};
casillas.forEach((c) => {
try { c.checked = localStorage.getItem('nomade:check:' + c.id) === '1'; } catch {}
c.addEventListener('change', () => {
try { localStorage.setItem('nomade:check:' + c.id, c.checked ? '1' : '0'); } catch {}
contarListas();
});
});
contarListas();
$$('img.pagina-foto, img.tarjeta-img, img.plato-img').forEach((img) => {
const quitar = () => {
const caja = img.parentElement;
if (!caja) return;
caja.classList.add('sin-foto');
if (caja.closest('.tarjeta--cita')) caja.append(h('span', 'insignia-iniciales', iniciales(img.alt)));
img.remove();
};
img.complete && !img.naturalWidth ? quitar() : img.addEventListener('error', quitar, { once: true });
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
let eventoInstalar;
const btnInstalar = $('#btn-instalar');
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); eventoInstalar = e; if (btnInstalar) btnInstalar.hidden = false; });
addEventListener('appinstalled', () => { if (btnInstalar) btnInstalar.hidden = true; });
btnInstalar?.addEventListener('click', async () => { eventoInstalar?.prompt(); await eventoInstalar?.userChoice; if (btnInstalar) btnInstalar.hidden = true; });
const btnCompartir = $('#btn-compartir');
btnCompartir?.addEventListener('click', async () => {
const url = location.href.split('#').at(0);
try {
if (navigator.share) return await navigator.share({ title: document.title, url });
await navigator.clipboard.writeText(url);
const orig = btnCompartir.textContent;
btnCompartir.textContent = '¡Link copiado!';
setTimeout(() => { btnCompartir.textContent = orig; }, 2000);
} catch {}
});