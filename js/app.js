// =============================================
// NÓMADE · js/app.js (Parte 1 de 2) — Marca, Contenidos y Enlaces WhatsApp
// =============================================

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (tag, cls, txt) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (txt !== undefined) el.textContent = txt;
  return el;
};
const iniciales = (n) =>
  String(n ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

/* ───────── 1. MARCA Y CONTENIDO DINÁMICO ───────── */
(() => {
  const cfg = window.NOMADE_CONFIG || window.CONFIG_REVISTA || {};
  const { revista = {}, agencia = {}, minorista = {} } = cfg;
  const esUrl = (u) => /^https?:\/\//i.test(u ?? '');
  const enlace = (txt, href, cls) =>
    Object.assign(h('a', cls, txt), { href }, esUrl(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
  const solo = (t) => String(t).replace(/[^\d+]/g, '');

  // Leer parámetros de URL (?demo=1&agencia=...&color=...&acento=...)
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

  // Aplicar paleta de colores al :root
  Object.entries(cfg.tema ?? {}).forEach(([clave, valor]) => {
    if (clave.startsWith('--') && valor) {
      document.documentElement.style.setProperty(clave, valor);
    }
  });

  // Aplicar textos dinámicos [data-texto]
  $$('[data-texto]').forEach((el) => {
    const ruta = el.dataset.texto.split('.');
    const clave = ruta.pop();
    const padre = ruta.reduce((o, k) => o?.[k], cfg);
    if (padre?.[clave]) el.textContent = padre[clave];
  });

  // Logos (Noelia García y Agencia Minorista)
  $$('[data-logo]').forEach((caja) => {
    caja.classList.toggle('insignia--oscura', agencia.logoFondo === 'oscuro');
    const fallback = () => caja.replaceChildren(h('span', 'insignia-iniciales', iniciales(agencia.nombre) || 'NG'));
    if (!agencia.logo) return fallback();
    const img = Object.assign(new Image(), { alt: agencia.nombre || 'Editorial', src: agencia.logo });
    img.addEventListener('error', fallback, { once: true });
    caja.replaceChildren(img);
  });

  $$('[data-logo-minorista]').forEach((caja) => {
    const nombreMin = minorista.nombre || revista.agenciaTapa || 'TA';
    const fallback = () => caja.replaceChildren(h('span', 'insignia-iniciales', iniciales(nombreMin)));
    if (!minorista.logo) return fallback();
    const img = Object.assign(new Image(), { alt: nombreMin, src: minorista.logo });
    img.addEventListener('error', fallback, { once: true });
    caja.replaceChildren(img);
  });

  // Contactos en Contratapa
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

  // Renderizado de tarjetas (Operadores, Salidas, Viajeros)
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

  // Operadores aliados
  const operadores = (cfg.operadores ?? []).filter((op) => op?.logo).slice(0, 9);
  const grillaOp = $('#operadores-lista');
  if (grillaOp) {
    if (!operadores.length) {
      grillaOp.replaceWith(Object.assign(h('div', 'aviso'), {
        innerHTML: '<strong>Espacio reservado para operadores mayoristas y aliados.</strong><p>¿Querés que tu marca llegue a agencias minoristas y viajeros de todo el país? Contactanos en la contratapa.</p>'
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

      // Ofertas de operadores
  const ofertasOp = (cfg.ofertasOperadores ?? []).filter((o) => o?.titulo).slice(0, 3);
  const listaOfertasOp = $('#ofertas-operadores-lista');
  if (listaOfertasOp) {
    if (!ofertasOp.length) {
      listaOfertasOp.replaceWith(Object.assign(h('div', 'aviso'), {
        innerHTML: '<strong>Espacio para salidas destacadas de operadores.</strong><p>Publicá tus paquetes grupales y promociones con consulta directa al WhatsApp de cada agencia.</p>'
      }));
    } else {
      ofertasOp.forEach((o) =>
        listaOfertasOp.append(tarjeta({ ...o, consulta: o.fecha ? `${o.titulo} (${o.fecha})` : o.titulo }))
      );
    }
  }

  // Próximas salidas
  const salidas = (cfg.salidas ?? []).filter((s) => s?.titulo).slice(0, 3);
  const listaSalidas = $('#salidas-lista');
  if (!salidas.length) quitar('salidas');
  else if (listaSalidas) {
    salidas.forEach((s) =>
      listaSalidas.append(tarjeta({ ...s, consulta: s.fecha ? `${s.titulo} (${s.fecha})` : s.titulo }))
    );
  }

  // Testimonios
  const viajeros = (cfg.viajeros ?? []).filter((v) => v?.nombre && v?.frase).slice(0, 3);
  if (!viajeros.length) quitar('viajeros');
  else viajeros.forEach((v) => $('#viajeros-lista')?.append(tarjeta({ foto: v.foto, pais: v.destino, titulo: v.nombre, texto: v.frase, cita: true })));

  // Planes comerciales en Contratapa
  const cajaVenta = $('#venta');
  if (cfg.venta?.planes?.length && cajaVenta) {
    const ul = h('ul', 'planes');
    cfg.venta.planes.forEach((plan) => {
      const li = h('li', 'plan');
      const btn = Object.assign(h('a', 'boton', 'Consultar'), { href: '#' });
      btn.dataset.consultar = `${revista.nombre ?? 'Revista'} · ${plan.nombre}`;
      li.append(h('strong', '', plan.nombre), h('span', '', plan.texto), plan.precio ? h('b', '', plan.precio) : '', btn);
      ul.append(li);
    });
    cajaVenta.append(h('h3', '', cfg.venta.titulo), h('p', '', cfg.venta.texto), ul);
    cajaVenta.hidden = false;
  }

  // Botones Consultar -> WhatsApp directo
  const redUrl = (agencia.redes ?? []).find((r) => esUrl(r.url))?.url ?? '';
  $$('[data-consultar]').forEach((b) => {
    const asunto = b.dataset.consultar || 'una propuesta de la revista';
    const msg = encodeURIComponent(`Hola! Te consulto desde la revista digital por: ${asunto}`);
    const waDestino = b.closest('#venta') ? agencia.whatsapp : (minorista.whatsapp || agencia.whatsapp || '');
    const dig = String(waDestino).replace(/\D/g, '');
    const href = dig
      ? `https://wa.me{dig}?text=${msg}`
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

/* ───────── 2. MOTOR DEL FLIPBOOK 3D Y MÓVIL (Compatible con Style Original) ───────── */
(() => {
  const libro = $('#flipbook') || $('.flipbook');
  if (!libro) return;

  // Agrupa las <section class="pagina"> de a pares dentro de <div class="hoja"> con lomo
  const sueltas = $$(':scope > .pagina', libro);
  if (sueltas.length) {
    for (let i = 0; i < sueltas.length; i += 2) {
      const hoja = h('div', 'hoja');
      sueltas[i].classList.add('pagina--frente');
      if (!$('.lomo', sueltas[i])) sueltas[i].append(h('div', 'lomo'));
      hoja.append(sueltas[i]);

      if (sueltas[i + 1]) {
        sueltas[i + 1].classList.add('pagina--dorso');
        if (!$('.lomo', sueltas[i + 1])) sueltas[i + 1].append(h('div', 'lomo'));
        hoja.append(sueltas[i + 1]);
      }
      libro.append(hoja);
    }
  }

  const hojas = $$('.hoja', libro);
  const paginas = $$('.pagina', libro);
  if (!hojas.length || !paginas.length) return;

  const ind = $('#indicador') || $('.nav-ind');
  const totalPaginas = paginas.length;
  let actual = 0;
  const esMovil = () => window.innerWidth <= 768;

  // Crear esquinas dobladas interactivas (.esquina--sig y .esquina--ant)
  paginas.forEach((p, idx) => {
    const esDorso = idx % 2 === 1;
    const esq = h('button', `esquina ${esDorso ? 'esquina--ant' : 'esquina--sig'}`);
    esq.type = 'button';
    esq.setAttribute('aria-label', esDorso ? 'Página anterior' : 'Página siguiente');
    if (idx === 0 && esDorso) esq.disabled = true;
    if (idx === totalPaginas - 1 && !esDorso) esq.disabled = true;
    esq.addEventListener('click', (e) => {
      e.stopPropagation();
      esDorso ? retroceder() : avanzar();
    });
    p.append(esq);
  });

  function render() {
    libro.classList.add('listo');
    libro.dataset.estado = actual === 0 ? 'portada' : actual >= totalPaginas - 1 ? 'contratapa' : 'abierto';

    if (esMovil()) {
      hojas.forEach((hoja, iHoja) => {
        const idxFrente = iHoja * 2;
        const idxDorso = iHoja * 2 + 1;
        const frente = $('.pagina--frente', hoja);
        const dorso = $('.pagina--dorso', hoja);
        const esActiva = idxFrente === actual || idxDorso === actual;

        hoja.style.transform = 'none';
        hoja.style.zIndex = esActiva ? '10' : '1';

        if (frente) {
          frente.style.display = idxFrente === actual ? 'flex' : 'none';
          frente.style.transform = 'none';
        }
        if (dorso) {
          dorso.style.display = idxDorso === actual ? 'flex' : 'none';
          dorso.style.transform = 'none';
        }
      });

      if (ind) {
        ind.textContent = actual === 0 ? 'Tapa' : actual >= totalPaginas - 1 ? 'Contratapa' : `${actual + 1} / ${totalPaginas}`;
      }
      return;
    }

    const hojaActual = Math.ceil(actual / 2);
    hojas.forEach((hoja, i) => {
      const frente = $('.pagina--frente', hoja);
      const dorso = $('.pagina--dorso', hoja);
      if (frente) frente.style.display = '';
      if (dorso) dorso.style.display = '';

      const volteada = i < hojaActual;
      hoja.classList.toggle('volteada', volteada);
      hoja.style.transform = volteada ? 'rotateY(-180deg)' : 'rotateY(0deg)';
      hoja.style.zIndex = volteada ? String(i + 1) : String(hojas.length - i + 10);
    });

    if (ind) {
      if (actual === 0) ind.textContent = 'Tapa';
      else if (actual >= totalPaginas - 1) ind.textContent = 'Contratapa';
      else {
        const izq = hojaActual * 2;
        ind.textContent = `${izq}–${Math.min(izq + 1, totalPaginas)} / ${totalPaginas}`;
      }
    }
  }

  function irA(indice) {
    actual = Math.max(0, Math.min(totalPaginas - 1, indice));
    render();
  }

  function avanzar() {
    irA(actual + (esMovil() ? 1 : actual === 0 ? 1 : 2));
  }

  function retroceder() {
    irA(actual - (esMovil() ? 1 : actual <= 2 ? 1 : 2));
  }

  // Enlaces internos (#indice, #estambul, #operadores, etc.)
  $$('[data-ir], a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const destino = link.dataset.ir || link.getAttribute('href')?.slice(1);
      if (!destino) return;
      const idx = paginas.findIndex((p) => p.id === destino);
      if (idx !== -1) {
        e.preventDefault();
        irA(idx);
      }
    });
  });

  // Teclado
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') avanzar();
    if (e.key === 'ArrowLeft') retroceder();
  });

  // Deslizamiento táctil (Swipe) y toque en bordes en celular
  let toqueX = 0;
  let toqueY = 0;
  libro.addEventListener('touchstart', (e) => {
    toqueX = e.touches[0].clientX;
    toqueY = e.touches[0].clientY;
  }, { passive: true });

  libro.addEventListener('touchend', (e) => {
    if (e.target.closest('a, button, input, label')) return;
    const dx = toqueX - e.changedTouches[0].clientX;
    const dy = toqueY - e.changedTouches[0].clientY;

    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      dx > 0 ? avanzar() : retroceder();
      return;
    }

    if (esMovil() && Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const ancho = window.innerWidth;
      if (toqueX > ancho * 0.65) avanzar();
      else if (toqueX < ancho * 0.35) retroceder();
    }
  }, { passive: true });

  window.addEventListener('resize', render);

  if (location.hash) {
    const idxHash = paginas.findIndex((p) => p.id === location.hash.slice(1));
    if (idxHash !== -1) actual = idxHash;
  }
  render();

  /* ───────── 3. CHECKLIST CON CONTADOR + COMPARTIR + PWA ───────── */
  const CLAVE_CHECK = 'nomade_checklist_v1';
  const guardados = JSON.parse(localStorage.getItem(CLAVE_CHECK) || '{}');
  const checks = $$('.checklist input[type="checkbox"], .lista-check input[type="checkbox"]');
  const progEl = $('.checklist-progreso');

  const actualizarProgreso = () => {
    if (!progEl || !checks.length) return;
    const marcados = checks.filter((c) => c.checked).length;
    progEl.textContent = `${marcados} de ${checks.length} listos`;
  };

  checks.forEach((chk, i) => {
    const key = chk.id || `item_${i}`;
    if (guardados[key]) chk.checked = true;
    chk.addEventListener('change', () => {
      guardados[key] = chk.checked;
      localStorage.setItem(CLAVE_CHECK, JSON.stringify(guardados));
      actualizarProgreso();
    });
  });
  actualizarProgreso();

  // Botón Compartir
  const btnCompartir = $('#btn-compartir') || $('[data-compartir]');
  if (btnCompartir) {
    btnCompartir.addEventListener('click', async () => {
      const datos = {
        title: document.title,
        text: 'Mirá esta revista digital de turismo interactiva:',
        url: location.href
      };
      if (navigator.share) {
        try { await navigator.share(datos); } catch {}
      } else {
        try {
          await navigator.clipboard.writeText(location.href);
          const orig = btnCompartir.textContent;
          btnCompartir.textContent = '¡Link copiado!';
setTimeout(() => { btnCompartir.textContent = orig; }, 2000);
} catch {}
}
});
}
// Botón Instalar App (PWA)
let eventoInstall = null;
const btnInstalar = $('#btn-instalar') || $('[data-instalar]');
window.addEventListener('beforeinstallprompt', (e) => {
e.preventDefault();
eventoInstall = e;
if (btnInstalar) btnInstalar.hidden = false;
});
if (btnInstalar) {
btnInstalar.addEventListener('click', async () => {
if (!eventoInstall) return;
eventoInstall.prompt();
await eventoInstall.userChoice;
eventoInstall = null;
});
}
// Registro de Service Worker
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
navigator.serviceWorker.register('sw.js').catch(() => {});
}
})();
  }
