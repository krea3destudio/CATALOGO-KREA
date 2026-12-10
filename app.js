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
    if (typeof construirGuiaArquitectonica === "function") requestAnimationFrame(construirGuiaArquitectonica);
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
  const archSvg = $("#architectural-guide");
  const pedidosEl = $("#pedidos-a-medida");
  const btnConsulta = $(".btn-consulta");

  let archPathEl = null;
  let archArrowEl = null;
  let archTotalLen = 0;
  let archStartY = 0;
  let archEndY = 0;

  function actualizarDibujoGuia() {
    if (!archPathEl || !archTotalLen || window.innerWidth <= 768) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pctScroll = Math.min(1, window.scrollY / maxScroll);
    const factorViewport = 0.65 + pctScroll * 0.38;
    const yActual = window.scrollY + window.innerHeight * factorViewport;
    const rango = Math.max(1, archEndY - archStartY);
    const progreso = Math.max(0, Math.min(1, (yActual - archStartY) / rango));

    archPathEl.style.strokeDashoffset = (archTotalLen * (1 - progreso)).toFixed(1);
    if (archArrowEl) archArrowEl.classList.toggle("is-shown", progreso >= 0.96);
  }

  function construirGuiaArquitectonica() {
    if (!archSvg || !hero) return;
    if (window.innerWidth <= 768) {
      archSvg.innerHTML = "";
      archPathEl = null;
      archArrowEl = null;
      return;
    }

    archSvg.style.height = "0px";
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = document.documentElement.scrollHeight;
    if (!W || !H) return;

    archStartY = hero.offsetTop + hero.offsetHeight + 24;
    const yCruce = pedidosEl ? pedidosEl.getBoundingClientRect().top + window.scrollY : H - 260;

    let btnLeft = 140;
    let targetY = yCruce + 150;
    if (btnConsulta) {
      const rBtn = btnConsulta.getBoundingClientRect();
      btnLeft = rBtn.left + window.scrollX;
      targetY = rBtn.top + window.scrollY + rBtn.height * 0.5;
    }
    archEndY = targetY;

    // Coordenadas ortogonales limpias en el margen izquierdo (sin tocar nunca las tarjetas)
    const x1 = Math.max(18, Math.min(btnLeft - 52, 42));
    const x2 = Math.max(x1 + 14, btnLeft - 32);
    const targetX = Math.max(x2 + 12, btnLeft - 12);
    const r = Math.min(8, Math.max(4, (x2 - x1) * 0.4));

    // Tramo 1: bajada recta por margen izq -> giro 90° suave en el espacio sobre Pedidos a medida
    // Tramo 2: cruce horizontal a x2 -> giro 90° suave hacia abajo hasta altura exacta del botón
    // Tramo 3: giro 90° hacia la derecha apuntando al borde izquierdo del botón "consultá tu pedido"
    const d = [
      `M ${x1.toFixed(1)} ${archStartY.toFixed(1)}`,
      `L ${x1.toFixed(1)} ${(yCruce - r).toFixed(1)}`,
      `Q ${x1.toFixed(1)} ${yCruce.toFixed(1)}, ${(x1 + r).toFixed(1)} ${yCruce.toFixed(1)}`,
      `L ${(x2 - r).toFixed(1)} ${yCruce.toFixed(1)}`,
      `Q ${x2.toFixed(1)} ${yCruce.toFixed(1)}, ${x2.toFixed(1)} ${(yCruce + r).toFixed(1)}`,
      `L ${x2.toFixed(1)} ${(targetY - r).toFixed(1)}`,
      `Q ${x2.toFixed(1)} ${targetY.toFixed(1)}, ${(x2 + r).toFixed(1)} ${targetY.toFixed(1)}`,
      `L ${(targetX - 5).toFixed(1)} ${targetY.toFixed(1)}`,
    ].join(" ");

    // Punta de flecha triangular minimalista apuntando hacia la derecha
    const ax = targetX;
    const ay = targetY;
    const arrowPoints = `${ax.toFixed(1)},${ay.toFixed(1)} ${(ax - 7).toFixed(1)},${(ay - 4).toFixed(1)} ${(ax - 7).toFixed(1)},${(ay + 4).toFixed(1)}`;

    archSvg.style.height = `${H}px`;
    archSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    archSvg.innerHTML = `
      <path id="arch-path" class="arch-path" d="${d}" />
      <polygon id="arch-arrow" class="arch-arrow" points="${arrowPoints}" />`;

    archPathEl = $("#arch-path");
    archArrowEl = $("#arch-arrow");
    archTotalLen = archPathEl.getTotalLength();
    archPathEl.style.strokeDasharray = `${archTotalLen.toFixed(1)}`;
    archPathEl.style.strokeDashoffset = `${archTotalLen.toFixed(1)}`;

    actualizarDibujoGuia();
  }

  if (navbar && hero) {
    const actualizarScroll = () => {
      const visible = hero.getBoundingClientRect().bottom <= 0;
      navbar.classList.toggle("is-visible", visible);
      if (archSvg) archSvg.classList.toggle("is-visible", visible);
      if (!visible && navbarLinks && menuToggle) {
        navbarLinks.classList.remove("abierto");
        menuToggle.setAttribute("aria-expanded", "false");
      }
      actualizarDibujoGuia();
    };
    const observador = new IntersectionObserver(actualizarScroll, { threshold: 0 });
    observador.observe(hero);
    window.addEventListener("scroll", actualizarScroll, { passive: true });

    let timerResize = 0;
    window.addEventListener("resize", () => {
      clearTimeout(timerResize);
      timerResize = setTimeout(() => {
        construirGuiaArquitectonica();
        actualizarScroll();
      }, 100);
    }, { passive: true });

    window.addEventListener("load", () => {
      construirGuiaArquitectonica();
      actualizarScroll();
    });
    construirGuiaArquitectonica();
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

  renderCategorias();
  renderProductos();
  renderCombos();
})();
