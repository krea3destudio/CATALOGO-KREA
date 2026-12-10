(() => {
  const $ = (sel) => document.querySelector(sel);
  const formatoPrecio = new Intl.NumberFormat("es-AR", {
    style: "currency", currency: NEGOCIO.moneda, maximumFractionDigits: 0,
  });
  const precioTexto = (p) => (p.precio > 0 ? formatoPrecio.format(p.precio) : "consultar");

  const estado = { categoria: "todos", busqueda: "", orden: "destacados" };

  function escapar(txt) {
    return String(txt).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function linkDmProducto(nombre) {
    const base = NEGOCIO.igDmBase || "https://ig.me/m/krea3d.estudio";
    return `${base}?text=${encodeURIComponent(`Hola Krea! Me interesa consultar por: ${nombre}`)}`;
  }

  // Datos del negocio
  document.title = `catálogo | ${NEGOCIO.nombre}`;
  $("#marca").textContent = NEGOCIO.nombre;
  $("#slogan").textContent = NEGOCIO.slogan;
  $("#subtitulo").textContent = NEGOCIO.subtitulo;
  $("#pie-contenido").innerHTML = `
    <div>
      <strong>${escapar(NEGOCIO.nombre)}</strong>
    </div>
    <div>
      <a href="${escapar(NEGOCIO.instagramUrl)}" target="_blank" rel="noopener noreferrer">${escapar(NEGOCIO.instagram)}</a> ·
      <a href="${escapar(NEGOCIO.link)}">consultá tu pedido</a>
    </div>`;

  function imagenHTML(p, i) {
    const alt = i % 2 === 1 ? " alt" : "";
    const contenido = p.imagen
      ? `<img src="${escapar(p.imagen)}" alt="${escapar(p.nombre)}" loading="lazy">`
      : `<span class="firma">krea3d</span><span class="texto-placeholder">${escapar(p.nombre.toLowerCase())}</span>`;
    return `<div class="imagen${alt}">${contenido}${p.destacado ? '<span class="etiqueta">destacado</span>' : ""}</div>`;
  }

  function renderCategorias() {
    const nombres = ["todos", ...CATEGORIAS];
    $("#categorias").innerHTML = nombres.map((c) => {
      const cant = c === "todos" ? PRODUCTOS.length : PRODUCTOS.filter((p) => p.categoria === c).length;
      return `<button class="chip ${c === estado.categoria ? "activo" : ""}" data-cat="${escapar(c)}">${escapar(c)} (${cant})</button>`;
    }).join("");
  }

  function filtrar() {
    const q = estado.busqueda.trim().toLowerCase();
    const lista = PRODUCTOS.filter((p) =>
      (estado.categoria === "todos" || p.categoria === estado.categoria) &&
      (!q || [p.nombre, p.descripcion, p.material, p.categoria].join(" ").toLowerCase().includes(q))
    );
    const precioOrden = (p) => (p.precio > 0 ? p.precio : Infinity); // "consultar" al final
    const ordenes = {
      "destacados": (a, b) => (b.destacado === true) - (a.destacado === true),
      "precio-asc": (a, b) => precioOrden(a) - precioOrden(b),
      "precio-desc": (a, b) => (b.precio || 0) - (a.precio || 0),
      "nombre": (a, b) => a.nombre.localeCompare(b.nombre, "es"),
    };
    return lista.sort(ordenes[estado.orden]);
  }

  function renderProductos() {
    const lista = filtrar();
    $("#contador").textContent = `${lista.length} producto${lista.length === 1 ? "" : "s"}`;
    $("#vacio").hidden = lista.length > 0;
    $("#grilla").innerHTML = lista.map((p, i) => `
      <article class="producto" data-id="${PRODUCTOS.indexOf(p)}" data-pos="${i}" tabindex="0">
        ${imagenHTML(p, i)}
        <div class="info">
          <span class="cat">${escapar(p.categoria)}</span>
          <h3>${escapar(p.nombre)}</h3>
          <span class="material">${escapar(p.material)}</span>
          <span class="precio">${precioTexto(p)}</span>
        </div>
      </article>`).join("");
    if (typeof construirTrail === "function") requestAnimationFrame(construirTrail);
  }

  function abrirModal(id, pos) {
    const p = PRODUCTOS[id];
    $("#modal-contenido").innerHTML = `
      <div class="modal-cuerpo">
        ${imagenHTML(p, Number(pos))}
        <div class="detalle">
          <span class="cat">${escapar(p.categoria)}</span>
          <h2>${escapar(p.nombre)}</h2>
          <p>${escapar(p.descripcion)}</p>
          <dl>
            <dt>material</dt><dd>${escapar(p.material)}</dd>
            <dt>medidas</dt><dd>${escapar(p.medidas)}</dd>
          </dl>
          <div class="detalle-pie">
            <span class="precio">${precioTexto(p)}</span>
            <a class="combo-accion" href="${escapar(linkDmProducto(p.nombre))}" target="_blank" rel="noopener noreferrer">consultar →</a>
          </div>
        </div>
      </div>`;
    $("#modal").showModal();
  }

  // Eventos
  $("#categorias").addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    estado.categoria = btn.dataset.cat;
    renderCategorias();
    renderProductos();
  });
  $("#buscador").addEventListener("input", (e) => { estado.busqueda = e.target.value; renderProductos(); });
  $("#orden").addEventListener("change", (e) => { estado.orden = e.target.value; renderProductos(); });
  $("#grilla").addEventListener("click", (e) => {
    const card = e.target.closest(".producto");
    if (card) abrirModal(card.dataset.id, card.dataset.pos);
  });
  $("#grilla").addEventListener("keydown", (e) => {
    const card = e.target.closest(".producto");
    if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirModal(card.dataset.id, card.dataset.pos); }
  });
  $("#modal .cerrar").addEventListener("click", () => $("#modal").close());
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") $("#modal").close(); });

  // Barra fija: aparece solo cuando el Hero sale de pantalla y menú hamburguesa en mobile
  const navbar = $("#navbar");
  const hero = $("#inicio");
  const menuToggle = $("#menu-toggle");
  const navbarLinks = $("#navbar-links");
  const trailSvg = $("#krea-scroll-trail");
  const catalogoEl = $("#catalogo");
  const combosEl = $("#combos");
  const pedidosEl = $("#pedidos-a-medida");
  const btnConsulta = $(".btn-consulta");

  let trailClipRect = null;
  let trailEndEl = null;
  let trailStartY = 0;
  let trailEndY = 0;

  function actualizarDibujoTrail() {
    if (!trailClipRect) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pctScroll = Math.min(1, window.scrollY / maxScroll);
    const factorViewport = 0.68 + pctScroll * 0.36;
    const altoScroll = Math.max(trailStartY + 80, window.scrollY + window.innerHeight * factorViewport);
    const altoRevelado = Math.min(trailEndY + 32, altoScroll);

    trailClipRect.setAttribute("height", altoRevelado.toFixed(0));
    if (trailEndEl) trailEndEl.classList.toggle("is-shown", altoRevelado >= trailEndY - 8);
  }

  function construirTrail() {
    if (!trailSvg || !hero) return;

    trailSvg.style.height = "0px";
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = document.documentElement.scrollHeight;
    if (!W || !H) return;

    const esMobile = W <= 768;
    trailStartY = hero.offsetTop + hero.offsetHeight + 14;

    const yCat = catalogoEl
      ? catalogoEl.getBoundingClientRect().top + window.scrollY - 22
      : trailStartY + (H - trailStartY) * 0.28;
    const yCombos = combosEl
      ? combosEl.getBoundingClientRect().top + window.scrollY - 8
      : trailStartY + (H - trailStartY) * 0.62;
    const yPedidos = pedidosEl
      ? pedidosEl.getBoundingClientRect().top + window.scrollY + 4
      : H - 240;

    let btnLeft = W * 0.15;
    let btnRight = W * 0.55;
    let btnMidY = yPedidos + 140;
    if (btnConsulta) {
      const rBtn = btnConsulta.getBoundingClientRect();
      btnLeft = rBtn.left + window.scrollX;
      btnRight = rBtn.right + window.scrollX;
      btnMidY = rBtn.top + window.scrollY + rBtn.height * 0.5;
    }

    const targetY = btnMidY;
    trailEndY = targetY;

    let dPartes = [];
    let arrowPoints = "";
    let pulseX = 0;

    if (!esMobile && btnLeft >= 70) {
      // PC (> 768px): baja por espacio lateral izquierdo, curva S suave entre catálogo y combos,
      // cruza limpia sobre "pedidos a medida" y entra horizontal (→) al borde izquierdo del botón
      const xIzq = Math.max(24, Math.min(btnLeft - 56, W * 0.065));
      const xDer = Math.min(W - 24, W * 0.935);
      const targetX = btnLeft - 10;
      pulseX = targetX - 4;

      dPartes = [
        `M ${xIzq.toFixed(1)} ${trailStartY.toFixed(1)}`,
        `C ${xIzq.toFixed(1)} ${(trailStartY + (yCombos - trailStartY) * 0.65).toFixed(1)}, ${xIzq.toFixed(1)} ${(yCombos - 90).toFixed(1)}, ${xIzq.toFixed(1)} ${(yCombos - 20).toFixed(1)}`,
        `C ${xIzq.toFixed(1)} ${(yCombos + 40).toFixed(1)}, ${xDer.toFixed(1)} ${(yCombos - 40).toFixed(1)}, ${xDer.toFixed(1)} ${(yCombos + 50).toFixed(1)}`,
        `C ${xDer.toFixed(1)} ${(yCombos + (yPedidos - yCombos) * 0.65).toFixed(1)}, ${xIzq.toFixed(1)} ${(yPedidos - 45).toFixed(1)}, ${xIzq.toFixed(1)} ${yPedidos.toFixed(1)}`,
        `C ${xIzq.toFixed(1)} ${(yPedidos + (targetY - yPedidos) * 0.85).toFixed(1)}, ${(targetX - 55).toFixed(1)} ${targetY.toFixed(1)}, ${(targetX - 8).toFixed(1)} ${targetY.toFixed(1)}`,
      ];
      arrowPoints = `${targetX.toFixed(1)},${targetY.toFixed(1)} ${(targetX - 9).toFixed(1)},${(targetY - 5).toFixed(1)} ${(targetX - 9).toFixed(1)},${(targetY + 5).toFixed(1)}`;
    } else {
      // Celular (<= 768px): zig-zag suave por los espacios horizontales libres entre bloques,
      // baja por el margen derecho limpio y gira apuntando al borde derecho del botón (←)
      const xIzq = 16;
      const xDer = W - 16;
      const xMargenDer = W - 12;
      const targetX = Math.min(xMargenDer - 14, btnRight + 10);
      const rCodo = Math.min(12, Math.max(5, (xMargenDer - targetX) * 0.35));
      pulseX = targetX + 4;

      dPartes = [
        `M ${xIzq.toFixed(1)} ${trailStartY.toFixed(1)}`,
        `C ${(W * 0.45).toFixed(1)} ${trailStartY.toFixed(1)}, ${xDer.toFixed(1)} ${(trailStartY + 18).toFixed(1)}, ${xDer.toFixed(1)} ${(trailStartY + 48).toFixed(1)}`,
        `C ${xDer.toFixed(1)} ${(trailStartY + (yCat - trailStartY) * 0.65).toFixed(1)}, ${xIzq.toFixed(1)} ${(yCat - 35).toFixed(1)}, ${xIzq.toFixed(1)} ${yCat.toFixed(1)}`,
        `C ${xIzq.toFixed(1)} ${(yCat + (yCombos - yCat) * 0.55).toFixed(1)}, ${xDer.toFixed(1)} ${(yCombos - 40).toFixed(1)}, ${xDer.toFixed(1)} ${yCombos.toFixed(1)}`,
        `C ${xDer.toFixed(1)} ${(yCombos + (yPedidos - yCombos) * 0.55).toFixed(1)}, ${xMargenDer.toFixed(1)} ${(yPedidos - 35).toFixed(1)}, ${xMargenDer.toFixed(1)} ${yPedidos.toFixed(1)}`,
        `L ${xMargenDer.toFixed(1)} ${(targetY - rCodo).toFixed(1)}`,
        `Q ${xMargenDer.toFixed(1)} ${targetY.toFixed(1)}, ${(xMargenDer - rCodo).toFixed(1)} ${targetY.toFixed(1)}`,
        `L ${(targetX + 8).toFixed(1)} ${targetY.toFixed(1)}`,
      ];
      arrowPoints = `${targetX.toFixed(1)},${targetY.toFixed(1)} ${(targetX + 9).toFixed(1)},${(targetY - 5).toFixed(1)} ${(targetX + 9).toFixed(1)},${(targetY + 5).toFixed(1)}`;
    }

    trailSvg.style.height = `${H}px`;
    trailSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    trailSvg.innerHTML = `
      <defs>
        <clipPath id="trail-clip" clipPathUnits="userSpaceOnUse">
          <rect id="trail-clip-rect" x="0" y="0" width="${W}" height="${Math.round(trailStartY + 80)}" />
        </clipPath>
      </defs>
      <g clip-path="url(#trail-clip)">
        <path class="trail-path" d="${dPartes.join(" ")}" />
      </g>
      <g id="trail-end" class="trail-end">
        <circle class="trail-pulse" cx="${pulseX.toFixed(1)}" cy="${targetY.toFixed(1)}" r="4.5" />
        <polygon class="trail-arrow" points="${arrowPoints}" />
      </g>`;

    trailClipRect = $("#trail-clip-rect");
    trailEndEl = $("#trail-end");
    actualizarDibujoTrail();
  }

  if (navbar && hero) {
    const actualizarScroll = () => {
      const visible = hero.getBoundingClientRect().bottom <= 0;
      navbar.classList.toggle("is-visible", visible);
      if (trailSvg) trailSvg.classList.toggle("is-visible", visible);
      if (!visible && navbarLinks && menuToggle) {
        navbarLinks.classList.remove("abierto");
        menuToggle.setAttribute("aria-expanded", "false");
      }
      actualizarDibujoTrail();
    };
    const observador = new IntersectionObserver(actualizarScroll, { threshold: 0 });
    observador.observe(hero);
    window.addEventListener("scroll", actualizarScroll, { passive: true });

    let timerResize = 0;
    window.addEventListener("resize", () => {
      clearTimeout(timerResize);
      timerResize = setTimeout(() => {
        construirTrail();
        actualizarScroll();
      }, 100);
    }, { passive: true });

    window.addEventListener("load", () => {
      construirTrail();
      actualizarScroll();
    });
    construirTrail();
    actualizarScroll();
  }

  if (menuToggle && navbarLinks) {
    menuToggle.addEventListener("click", () => {
      const abierto = navbarLinks.classList.toggle("abierto");
      menuToggle.setAttribute("aria-expanded", abierto);
    });
    navbarLinks.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        navbarLinks.classList.remove("abierto");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function renderCombos() {
    const cont = $("#grilla-combos");
    if (!cont || cont.children.length > 0 || typeof COMBOS === "undefined") return;
    cont.innerHTML = COMBOS.map((c, i) => {
      const img = c.imagen
        ? `<img src="${escapar(c.imagen)}" alt="${escapar(c.nombre)}" loading="lazy">`
        : `<span class="firma">krea3d</span><span class="texto-placeholder">${escapar(c.nombre.toLowerCase())}</span>`;
      const items = (c.incluye || []).map((item) => `<li>${escapar(item)}</li>`).join("");
      const anterior = c.precioAnterior > 0
        ? `<span class="combo-anterior">${formatoPrecio.format(c.precioAnterior)}</span>`
        : "";
      return `
        <article class="combo-card">
          <div class="combo-top">
            <span class="combo-tag">${escapar(c.etiqueta)}</span>
          </div>
          <div class="combo-img${i % 2 === 1 ? " alt" : ""}">${img}</div>
          <div class="combo-cuerpo">
            <h3>${escapar(c.nombre)}</h3>
            <ul class="combo-lista">${items}</ul>
            <div class="combo-pie">
              <div class="combo-precios">
                <span class="combo-precio">${formatoPrecio.format(c.precio)}</span>
                ${anterior}
              </div>
              <a class="combo-accion" href="${escapar(linkDmProducto(c.nombre))}" target="_blank" rel="noopener noreferrer">pedir combo →</a>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  // Copiado automático seguro (iOS, Android y PC) + toast + apertura diferida de Instagram DM
  const toastDm = $("#toast-dm");
  const MENSAJE_PEDIDO = "Hola! Quiero consultar por un presupuesto para un proyecto o impresión 3D";
  let timerToast = 0;

  function mostrarToast(texto) {
    if (!toastDm) return;
    toastDm.textContent = texto;
    toastDm.classList.add("visible");
    clearTimeout(timerToast);
    timerToast = setTimeout(() => toastDm.classList.remove("visible"), 3000);
  }

  function copiarConTextarea(texto) {
    const aux = document.createElement("textarea");
    aux.value = texto;
    aux.setAttribute("readonly", "");
    aux.style.position = "fixed";
    aux.style.left = "-9999px";
    aux.style.top = "0";
    document.body.appendChild(aux);
    aux.select();
    aux.setSelectionRange(0, 99999);
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(aux);
  }

  function copiarAlPortapapeles(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).catch(() => copiarConTextarea(texto));
    }
    copiarConTextarea(texto);
    return Promise.resolve();
  }

  document.addEventListener("click", (e) => {
    const enlace = e.target.closest('a[href*="ig.me/m/krea3d.estudio"]');
    if (!enlace) return;
    e.preventDefault();
    e.stopPropagation();

    const urlDestino = enlace.href;
    let textoCopiar = MENSAJE_PEDIDO;
    try {
      const url = new URL(urlDestino);
      const param = url.searchParams.get("text");
      if (param) textoCopiar = param;
    } catch (_) {}

    copiarAlPortapapeles(textoCopiar);
    mostrarToast("✓ Mensaje copiado. Pegalo en el chat de Instagram.");

    const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    // En PC: abre únicamente en pestaña nueva y corta la ejecución (nunca modifica la pestaña actual)
    if (!esMovil) {
      window.open(urlDestino, "_blank", "noopener,noreferrer");
      return;
    }

    // En celular: Universal Link de Meta (ig.me/m/) que abre directo el chat DM en la app nativa de Instagram
    setTimeout(() => {
      window.location.href = urlDestino;
    }, 350);
  });

  renderCategorias();
  renderProductos();
  renderCombos();
})();
