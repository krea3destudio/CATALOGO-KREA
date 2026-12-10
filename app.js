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
      <a href="${escapar(NEGOCIO.instagramUrl)}" target="_blank" rel="noopener">${escapar(NEGOCIO.instagram)}</a> ·
      <a href="${escapar(NEGOCIO.link)}" target="_blank" rel="noopener">consultá tu proyecto</a>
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
            <a class="combo-accion" href="${escapar(NEGOCIO.link)}" target="_blank" rel="noopener">consultar →</a>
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
              <a class="combo-accion" href="${escapar(NEGOCIO.link)}" target="_blank" rel="noopener">pedir combo →</a>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  // Recorrido continuo SVG orgánico con bucles circulares amplios y revelado progresivo al scrollear
  const pieEl = $("#contacto");
  let clipRect = null;
  let inicioY = 0;

  function generarPathOrganico(W, yInicio, yFin) {
    const esMobile = W <= 640;
    const xIzq = W * (esMobile ? 0.14 : 0.08);
    const xDer = W * (esMobile ? 0.86 : 0.92);
    const r = esMobile ? Math.min(54, W * 0.13) : Math.min(108, W * 0.095);
    const altoTotal = Math.max(650, yFin - yInicio);
    const pasos = Math.max(3, Math.round(altoTotal / 700));
    const altoPaso = altoTotal / pasos;

    let d = `M ${(W * 0.78).toFixed(1)} ${yInicio.toFixed(1)}`;
    let y = yInicio;
    let ladoIzq = true;

    for (let i = 0; i < pasos; i++) {
      const yFinPaso = y + altoPaso;
      const yMed = y + altoPaso * 0.5;
      const xDest = ladoIzq ? xIzq : xDer;

      // 2 o 3 rulos circulares amplios hacia los costados con curvas Bézier C/S fluidas
      const hacerRulo = i === 0 || i === Math.floor(pasos / 2) || (pasos >= 5 && i === pasos - 1);
      if (hacerRulo) {
        const dir = ladoIzq ? -1 : 1;
        const cx = ladoIzq ? W * (esMobile ? 0.34 : 0.24) : W * (esMobile ? 0.66 : 0.76);
        const cy = yMed;
        // Entrada curva amplia hacia el costado del rulo
        d += ` C ${(cx - dir * r * 1.9).toFixed(1)} ${(y + altoPaso * 0.18).toFixed(1)}, ${(cx - dir * r * 1.2).toFixed(1)} ${(cy - r * 1.05).toFixed(1)}, ${(cx + dir * r * 0.85).toFixed(1)} ${(cy - r * 0.15).toFixed(1)}`;
        // Bucle circular redondeado (C + S para continuidad de tangente)
        d += ` C ${(cx + dir * r * 1.45).toFixed(1)} ${(cy + r * 0.85).toFixed(1)}, ${(cx - dir * r * 0.55).toFixed(1)} ${(cy + r * 1.35).toFixed(1)}, ${(cx - dir * r * 0.95).toFixed(1)} ${(cy + r * 0.1).toFixed(1)}`;
        d += ` S ${(cx + dir * r * 0.75).toFixed(1)} ${(cy - r * 0.85).toFixed(1)}, ${xDest.toFixed(1)} ${yFinPaso.toFixed(1)}`;
      } else {
        // Onda orgánica asimétrica suave
        const xCtrl1 = ladoIzq ? W * 0.85 : W * 0.15;
        const xCtrl2 = ladoIzq ? W * 0.08 : W * 0.92;
        d += ` C ${xCtrl1.toFixed(1)} ${(y + altoPaso * 0.35).toFixed(1)}, ${xCtrl2.toFixed(1)} ${(y + altoPaso * 0.68).toFixed(1)}, ${xDest.toFixed(1)} ${yFinPaso.toFixed(1)}`;
      }

      y = yFinPaso;
      ladoIzq = !ladoIzq;
    }
    return d;
  }

  function actualizarDibujoScroll() {
    if (!clipRect) return;
    const altoRevelado = Math.max(inicioY + 120, window.scrollY + window.innerHeight * 0.78);
    clipRect.setAttribute("height", altoRevelado.toFixed(0));
  }

  function construirRecorrido() {
    if (!svgFondo) return;
    svgFondo.style.height = "0px";
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = document.documentElement.scrollHeight;
    if (!W || !H) return;

    inicioY = hero ? hero.offsetTop + hero.offsetHeight : 0;
    const finY = pieEl ? pieEl.offsetTop : H;

    svgFondo.style.height = `${H}px`;
    svgFondo.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const d = generarPathOrganico(W, inicioY + 18, Math.max(inicioY + 450, finY - 18));
    const flechas = "&gt; ".repeat(420).trim();

    svgFondo.innerHTML = `
      <defs>
        <path id="scroll-arrows-curve" d="${d}" fill="none" />
        <clipPath id="scroll-arrows-clip" clipPathUnits="userSpaceOnUse">
          <rect id="scroll-arrows-clip-rect" x="0" y="0" width="${W}" height="${Math.round(inicioY + 120)}" />
        </clipPath>
      </defs>
      <g clip-path="url(#scroll-arrows-clip)">
        <text class="scroll-arrows-text">
          <textPath href="#scroll-arrows-curve" xlink:href="#scroll-arrows-curve" startOffset="0%">${flechas}</textPath>
        </text>
      </g>`;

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
