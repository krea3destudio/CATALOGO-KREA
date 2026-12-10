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
      <a href="${escapar(NEGOCIO.link)}" target="_blank" rel="noopener noreferrer">consultá tu pedido</a>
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
    if (typeof construirRecorrido === "function") requestAnimationFrame(construirRecorrido);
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
  const svgFondo = $("#scroll-arrows-path");

  if (navbar && hero) {
    const actualizarNavbar = () => {
      const visible = hero.getBoundingClientRect().bottom <= 0;
      navbar.classList.toggle("is-visible", visible);
      if (svgFondo) svgFondo.classList.toggle("is-visible", visible);
      if (!visible && navbarLinks && menuToggle) {
        navbarLinks.classList.remove("abierto");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    };
    const observador = new IntersectionObserver(actualizarNavbar, { threshold: 0 });
    observador.observe(hero);
    window.addEventListener("scroll", actualizarNavbar, { passive: true });
    window.addEventListener("resize", actualizarNavbar, { passive: true });
    actualizarNavbar();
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

  // Recorrido continuo SVG orgánico con 4-5 rulos amplios que termina apuntando a "consultá tu proyecto"
  const pieEl = $("#contacto");
  const btnConsulta = $(".btn-consulta");
  let clipRect = null;
  let inicioY = 0;
  let limiteMaxY = 0;

  function generarPathOrganico(W, yInicio, targetX, targetY) {
    const esMobile = W <= 640;
    const xIzq = W * (esMobile ? 0.08 : 0.05);
    const xDer = W * (esMobile ? 0.92 : 0.95);
    const rBase = esMobile ? Math.min(62, W * 0.16) : Math.min(118, W * 0.095);

    const tramoFinalAlto = esMobile ? 140 : 190;
    const yAntesFinal = Math.max(yInicio + 260, targetY - tramoFinalAlto);
    const altoCuerpo = yAntesFinal - yInicio;

    // Muchas vueltas y rulos enredados (uno cada ~380-440px)
    const numVueltas = Math.max(6, Math.round(altoCuerpo / (esMobile ? 380 : 440)));
    const altoPaso = altoCuerpo / numVueltas;

    let d = `M ${(W * 0.80).toFixed(1)} ${yInicio.toFixed(1)}`;
    let y = yInicio;
    let ladoIzq = true;

    for (let i = 0; i < numVueltas; i++) {
      const yFinPaso = y + altoPaso;
      const yMed = y + altoPaso * 0.52;
      const isUltimo = i === numVueltas - 1;
      const r = rBase * (i % 2 === 0 ? 1.05 : 0.82);
      const dir = ladoIzq ? -1 : 1;

      // Centros alternando entre los costados y el centro para dar efecto enredado orgánico
      const cx = ladoIzq
        ? W * (esMobile ? 0.28 + (i % 3) * 0.08 : 0.20 + (i % 3) * 0.10)
        : W * (esMobile ? 0.72 - (i % 3) * 0.08 : 0.80 - (i % 3) * 0.10);
      const cy = yMed;
      const xDest = isUltimo ? xDer : (ladoIzq ? xIzq : xDer);

      // Primera lazada amplia entrando al rulo
      d += ` C ${(cx - dir * r * 2.1).toFixed(1)} ${(y + altoPaso * 0.12).toFixed(1)}, ${(cx - dir * r * 1.15).toFixed(1)} ${(cy - r * 1.15).toFixed(1)}, ${(cx + dir * r * 0.95).toFixed(1)} ${(cy - r * 0.20).toFixed(1)}`;
      // Rulo principal enredado (vuelta completa cruzándose sobre sí misma)
      d += ` C ${(cx + dir * r * 1.65).toFixed(1)} ${(cy + r * 0.95).toFixed(1)}, ${(cx - dir * r * 0.70).toFixed(1)} ${(cy + r * 1.45).toFixed(1)}, ${(cx - dir * r * 1.05).toFixed(1)} ${(cy + r * 0.05).toFixed(1)}`;
      // Contravuelta orgánica que sale hacia el lado opuesto
      d += ` S ${(cx + dir * r * 0.90).toFixed(1)} ${(cy - r * 0.95).toFixed(1)}, ${xDest.toFixed(1)} ${yFinPaso.toFixed(1)}`;

      y = yFinPaso;
      ladoIzq = !ladoIzq;
    }

    // Tramo final: hace un último rulo/curva por la derecha y apunta directo al botón "consultá tu proyecto"
    const ctrl1X = Math.min(W - 8, Math.max(xDer, targetX + (esMobile ? 75 : 170)));
    const ctrl1Y = yAntesFinal + tramoFinalAlto * 0.72;
    const ctrl2X = Math.min(W - 10, targetX + (esMobile ? 55 : 120));
    const ctrl2Y = targetY;
    d += ` C ${ctrl1X.toFixed(1)} ${ctrl1Y.toFixed(1)}, ${ctrl2X.toFixed(1)} ${ctrl2Y.toFixed(1)}, ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;

    return d;
  }

  function actualizarDibujoScroll() {
    if (!clipRect) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pctScroll = Math.min(1, window.scrollY / maxScroll);
    // A medida que nos acercamos al final de la página, revelamos hasta el 100% del viewport
    // para que en mobile y desktop siempre llegue completo hasta el botón "consultá tu proyecto"
    const factorViewport = 0.78 + pctScroll * 0.25;
    const altoScroll = Math.max(inicioY + 120, window.scrollY + window.innerHeight * factorViewport);
    const altoRevelado = limiteMaxY ? Math.min(limiteMaxY, altoScroll) : altoScroll;
    clipRect.setAttribute("height", altoRevelado.toFixed(0));
  }

  function construirRecorrido() {
    if (!svgFondo) return;
    svgFondo.style.height = "0px";
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = document.documentElement.scrollHeight;
    if (!W || !H) return;

    inicioY = hero ? hero.offsetTop + hero.offsetHeight : 0;
    const finFooterY = pieEl ? pieEl.offsetTop : H;

    // Coordenadas exactas del botón "consultá tu proyecto" (apuntando a 16px a su derecha)
    let targetX = W * 0.4;
    let targetY = Math.max(inicioY + 500, finFooterY - 90);
    if (btnConsulta) {
      const rBtn = btnConsulta.getBoundingClientRect();
      targetX = Math.min(W - 18, rBtn.right + window.scrollX + 16);
      targetY = rBtn.top + window.scrollY + rBtn.height * 0.5;
    }
    limiteMaxY = Math.min(finFooterY - 4, targetY + 45);

    svgFondo.style.height = `${H}px`;
    svgFondo.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const d = generarPathOrganico(W, inicioY + 16, targetX, targetY);
    svgFondo.innerHTML = `
      <defs>
        <path id="scroll-arrows-curve" d="${d}" fill="none" />
        <clipPath id="scroll-arrows-clip" clipPathUnits="userSpaceOnUse">
          <rect id="scroll-arrows-clip-rect" x="0" y="0" width="${W}" height="${Math.round(inicioY + 120)}" />
        </clipPath>
      </defs>
      <g clip-path="url(#scroll-arrows-clip)">
        <text class="scroll-arrows-text">
          <textPath id="scroll-arrows-tp" href="#scroll-arrows-curve" xlink:href="#scroll-arrows-curve" startOffset="0%"></textPath>
        </text>
      </g>`;

    const curveEl = $("#scroll-arrows-curve");
    const tpEl = $("#scroll-arrows-tp");
    if (curveEl && tpEl) {
      const esMobile = W <= 640;
      const len = curveEl.getTotalLength();
      // Paso generoso: SVG recorta automáticamente cualquier excedente al final del path,
      // garantizando que las flechas lleguen siempre hasta el último píxel frente al botón
      const pasoPx = esMobile ? 13 : 22;
      const cant = Math.max(20, Math.ceil(len / pasoPx));
      tpEl.textContent = "> ".repeat(cant).trim();
    }

    clipRect = $("#scroll-arrows-clip-rect");
    actualizarDibujoScroll();
  }

  let rafScroll = 0;
  window.addEventListener("scroll", () => {
    if (rafScroll) return;
    rafScroll = requestAnimationFrame(() => {
      rafScroll = 0;
      actualizarDibujoScroll();
    });
  }, { passive: true });

  let timerResize = 0;
  window.addEventListener("resize", () => {
    clearTimeout(timerResize);
    timerResize = setTimeout(construirRecorrido, 120);
  }, { passive: true });

  renderCategorias();
  renderProductos();
  renderCombos();
  window.addEventListener("load", construirRecorrido);
})();
