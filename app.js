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
  const catalogoEl = $("#catalogo");
  const combosEl = $("#combos");
  const pedidosEl = $("#pedidos-a-medida");
  const btnConsulta = $(".btn-consulta");

  let archPathEl = null;
  let archArrowEl = null;
  let archTotalLen = 0;
  let archStartY = 0;
  let archEndY = 0;

  function actualizarDibujoGuia() {
    if (!archPathEl || !archTotalLen) return;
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

    archSvg.style.height = "0px";
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = document.documentElement.scrollHeight;
    if (!W || !H) return;

    const esMobile = W <= 768;
    archStartY = hero.offsetTop + hero.offsetHeight + 14;

    // Alturas reales de los espacios libres entre secciones
    const yCat = catalogoEl
      ? catalogoEl.getBoundingClientRect().top + window.scrollY - 22
      : archStartY + (H - archStartY) * 0.28;
    const yCombos = combosEl
      ? combosEl.getBoundingClientRect().top + window.scrollY - 8
      : archStartY + (H - archStartY) * 0.62;
    const yPedidos = pedidosEl
      ? pedidosEl.getBoundingClientRect().top + window.scrollY + 6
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

    const xIzq = W * (esMobile ? 0.08 : 0.07);
    const xDer = W * (esMobile ? 0.92 : 0.93);
    const entrarPorIzq = !esMobile && btnLeft >= 70;

    // Curvas Bézier suaves y ordenadas aprovechando los espacios libres entre secciones
    const dPartes = [
      // Arranca debajo del Hero a la derecha y cruza suave hacia la izquierda entre Fiestas y Catálogo
      `M ${xDer.toFixed(1)} ${archStartY.toFixed(1)}`,
      `C ${xDer.toFixed(1)} ${(archStartY + (yCat - archStartY) * 0.65).toFixed(1)}, ${xIzq.toFixed(1)} ${(archStartY + (yCat - archStartY) * 0.35).toFixed(1)}, ${xIzq.toFixed(1)} ${yCat.toFixed(1)}`,
      // Baja por el catálogo y cruza amplio hacia la derecha en el espacio libre antes de Combos
      `C ${xIzq.toFixed(1)} ${(yCat + (yCombos - yCat) * 0.55).toFixed(1)}, ${xDer.toFixed(1)} ${(yCat + (yCombos - yCat) * 0.45).toFixed(1)}, ${xDer.toFixed(1)} ${yCombos.toFixed(1)}`,
    ];

    let arrowPoints = "";
    const targetY = btnMidY;
    archEndY = targetY;

    if (entrarPorIzq) {
      // Escritorio (> 768px): cruza limpio hacia la izquierda antes de Pedidos a medida y entra horizontal (→) al borde izquierdo del botón
      const targetX = btnLeft - 12;
      dPartes.push(
        `C ${xDer.toFixed(1)} ${(yCombos + (yPedidos - yCombos) * 0.55).toFixed(1)}, ${xIzq.toFixed(1)} ${(yCombos + (yPedidos - yCombos) * 0.45).toFixed(1)}, ${xIzq.toFixed(1)} ${yPedidos.toFixed(1)}`,
        `C ${xIzq.toFixed(1)} ${(yPedidos + (targetY - yPedidos) * 0.85).toFixed(1)}, ${(targetX - 55).toFixed(1)} ${targetY.toFixed(1)}, ${(targetX - 5).toFixed(1)} ${targetY.toFixed(1)}`
      );
      arrowPoints = `${targetX.toFixed(1)},${targetY.toFixed(1)} ${(targetX - 7).toFixed(1)},${(targetY - 4).toFixed(1)} ${(targetX - 7).toFixed(1)},${(targetY + 4).toFixed(1)}`;
    } else {
      // Celular (<= 768px): se acomoda en el margen derecho libre (W - 12px), baja vertical sin tocar el texto y gira 90° a la izquierda (←) al borde derecho del botón
      const xMargenDer = W - 12;
      const targetX = Math.min(xMargenDer - 14, btnRight + 10);
      const rCodo = Math.min(10, Math.max(4, (xMargenDer - targetX) * 0.35));
      dPartes.push(
        `C ${xDer.toFixed(1)} ${(yCombos + (yPedidos - yCombos) * 0.5).toFixed(1)}, ${xMargenDer.toFixed(1)} ${(yCombos + (yPedidos - yCombos) * 0.5).toFixed(1)}, ${xMargenDer.toFixed(1)} ${yPedidos.toFixed(1)}`,
        `L ${xMargenDer.toFixed(1)} ${(targetY - rCodo).toFixed(1)}`,
        `Q ${xMargenDer.toFixed(1)} ${targetY.toFixed(1)}, ${(xMargenDer - rCodo).toFixed(1)} ${targetY.toFixed(1)}`,
        `L ${(targetX + 5).toFixed(1)} ${targetY.toFixed(1)}`
      );
      arrowPoints = `${targetX.toFixed(1)},${targetY.toFixed(1)} ${(targetX + 7).toFixed(1)},${(targetY - 4).toFixed(1)} ${(targetX + 7).toFixed(1)},${(targetY + 4).toFixed(1)}`;
    }

    archSvg.style.height = `${H}px`;
    archSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    archSvg.innerHTML = `
      <path id="arch-path" class="arch-path" d="${dPartes.join(" ")}" />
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

    // En celular: deep link a la app nativa con respaldo único tras 1200ms si no se abrió la app
    setTimeout(() => {
      const fallback = setTimeout(() => {
        if (!document.hidden) window.location.href = urlDestino;
      }, 1200);
      const cancelarFallback = () => {
        if (document.hidden) {
          clearTimeout(fallback);
          document.removeEventListener("visibilitychange", cancelarFallback);
        }
      };
      document.addEventListener("visibilitychange", cancelarFallback);
      window.location.href = "instagram://user?username=krea3d.estudio";
    }, 350);
  });

  renderCategorias();
  renderProductos();
  renderCombos();
})();
