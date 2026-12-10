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

  // Recorrido continuo SVG ordenado y arquitectónico: margen izq (1 bucle) -> cruce entre catálogo y combos (1 bucle centro-der) -> botón "consultá tu pedido"
  const pieEl = $("#contacto");
  const combosEl = $("#combos");
  const btnConsulta = $(".btn-consulta");
  let clipRect = null;
  let inicioY = 0;
  let limiteMaxY = 0;

  function generarPathArquitectonico(W, yInicio, yCruce, targetX, targetY, entrarPorIzq) {
    const esMobile = W <= 640;
    const xIzq = esMobile ? 22 : Math.max(48, W * 0.055);
    const xDer = esMobile ? W - 22 : Math.min(W - 48, W * 0.945);
    const r1 = esMobile ? 34 : Math.min(72, W * 0.055);
    const r2 = esMobile ? 36 : Math.min(76, W * 0.058);

    // 1) Bajada prolija por el margen izquierdo con 1 bucle redondo suave en la mitad del catálogo
    const yLoop1 = yInicio + (yCruce - yInicio) * 0.48;
    let d = `M ${xIzq.toFixed(1)} ${yInicio.toFixed(1)}`;
    // Baja vertical suave hasta la entrada del bucle izquierdo
    d += ` C ${xIzq.toFixed(1)} ${(yInicio + (yLoop1 - yInicio) * 0.5).toFixed(1)}, ${xIzq.toFixed(1)} ${(yLoop1 - r1 * 1.4).toFixed(1)}, ${(xIzq + r1 * 0.35).toFixed(1)} ${(yLoop1 - r1).toFixed(1)}`;
    // Bucle circular limpio hacia la derecha del margen izquierdo
    d += ` C ${(xIzq + r1 * 1.9).toFixed(1)} ${(yLoop1 - r1).toFixed(1)}, ${(xIzq + r1 * 1.9).toFixed(1)} ${(yLoop1 + r1).toFixed(1)}, ${(xIzq + r1 * 0.35).toFixed(1)} ${(yLoop1 + r1).toFixed(1)}`;
    // Vuelve suave al margen izquierdo y baja hasta la curva de giro hacia el cruce horizontal
    d += ` C ${(xIzq - r1 * 0.35).toFixed(1)} ${(yLoop1 + r1).toFixed(1)}, ${xIzq.toFixed(1)} ${(yLoop1 + r1 * 2.2).toFixed(1)}, ${xIzq.toFixed(1)} ${(yCruce - r2).toFixed(1)}`;

    // 2) Giro redondeado y cruce horizontal limpio por el espacio entre Catálogo y Combos
    const cx2 = W * (esMobile ? 0.62 : 0.66);
    d += ` C ${xIzq.toFixed(1)} ${yCruce.toFixed(1)}, ${(xIzq + r2 * 1.2).toFixed(1)} ${yCruce.toFixed(1)}, ${(cx2 - r2).toFixed(1)} ${yCruce.toFixed(1)}`;
    // Segundo bucle redondo simétrico en el centro-derecha sobre la línea de cruce
    d += ` C ${(cx2 + r2 * 0.2).toFixed(1)} ${yCruce.toFixed(1)}, ${(cx2 + r2).toFixed(1)} ${(yCruce - r2 * 1.65).toFixed(1)}, ${cx2.toFixed(1)} ${(yCruce - r2 * 1.65).toFixed(1)}`;
    d += ` C ${(cx2 - r2).toFixed(1)} ${(yCruce - r2 * 1.65).toFixed(1)}, ${(cx2 - r2 * 0.2).toFixed(1)} ${yCruce.toFixed(1)}, ${(cx2 + r2).toFixed(1)} ${yCruce.toFixed(1)}`;

    // Continúa hasta el margen derecho y gira suavemente hacia abajo
    d += ` C ${(xDer - r2 * 0.8).toFixed(1)} ${yCruce.toFixed(1)}, ${xDer.toFixed(1)} ${yCruce.toFixed(1)}, ${xDer.toFixed(1)} ${(yCruce + r2).toFixed(1)}`;

    // 3) Descenso ordenado hacia el costado del botón "consultá tu pedido"
    if (entrarPorIzq) {
      // En desktop: baja por la derecha de Combos, cruza limpio sobre Pedidos a medida al margen izq y apunta al lado izquierdo del botón
      const yGiroFinal = Math.max(yCruce + r2 * 1.8, targetY - 140);
      d += ` C ${xDer.toFixed(1)} ${(yCruce + (yGiroFinal - yCruce) * 0.55).toFixed(1)}, ${xDer.toFixed(1)} ${yGiroFinal.toFixed(1)}, ${(xDer - r2).toFixed(1)} ${yGiroFinal.toFixed(1)}`;
      d += ` C ${(W * 0.5).toFixed(1)} ${yGiroFinal.toFixed(1)}, ${xIzq.toFixed(1)} ${yGiroFinal.toFixed(1)}, ${xIzq.toFixed(1)} ${(yGiroFinal + 55).toFixed(1)}`;
      d += ` C ${xIzq.toFixed(1)} ${targetY.toFixed(1)}, ${(targetX - 45).toFixed(1)} ${targetY.toFixed(1)}, ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;
    } else {
      // En celular: baja prolijo por el margen derecho y gira horizontalmente hacia la izquierda apuntando exacto al costado derecho del botón
      d += ` C ${xDer.toFixed(1)} ${(yCruce + (targetY - yCruce) * 0.65).toFixed(1)}, ${xDer.toFixed(1)} ${targetY.toFixed(1)}, ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;
    }

    return d;
  }

  function actualizarDibujoScroll() {
    if (!clipRect) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pctScroll = Math.min(1, window.scrollY / maxScroll);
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

    // Altura exacta del espacio libre entre la grilla del catálogo y la sección Combos
    let yCruce = inicioY + (finFooterY - inicioY) * 0.58;
    if (combosEl) {
      const rCombos = combosEl.getBoundingClientRect();
      yCruce = rCombos.top + window.scrollY - 8;
    }

    // Coordenadas exactas del botón "consultá tu pedido"
    let targetX = W * 0.2;
    let targetY = Math.max(yCruce + 240, finFooterY - 90);
    let entrarPorIzq = W > 640;
    if (btnConsulta) {
      const rBtn = btnConsulta.getBoundingClientRect();
      const btnLeft = rBtn.left + window.scrollX;
      const btnRight = rBtn.right + window.scrollX;
      targetY = rBtn.top + window.scrollY + rBtn.height * 0.5;
      entrarPorIzq = btnLeft >= 80;
      targetX = entrarPorIzq
        ? btnLeft - 14
        : Math.min(W - 16, btnRight + 14);
    }
    limiteMaxY = Math.min(finFooterY - 4, targetY + 45);

    svgFondo.style.height = `${H}px`;
    svgFondo.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const d = generarPathArquitectonico(W, inicioY + 24, yCruce, targetX, targetY, entrarPorIzq);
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
      const pasoPx = esMobile ? 10.5 : 13.5;
      const cant = Math.max(30, Math.ceil(len / pasoPx));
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
