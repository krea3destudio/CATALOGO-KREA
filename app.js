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
    <div class="pie-marca">
      <img src="img/logo-krea-navidad.png" alt="${escapar(NEGOCIO.nombre)}" class="pie-logo" />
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
    if (typeof observarProductos === "function") observarProductos();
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

  if (navbar && hero) {
    const actualizarScroll = () => {
      const visible = hero.getBoundingClientRect().bottom <= 0;
      navbar.classList.toggle("is-visible", visible);
      if (!visible && navbarLinks && menuToggle) {
        navbarLinks.classList.remove("abierto");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    };
    const observadorHero = new IntersectionObserver(actualizarScroll, { threshold: 0 });
    observadorHero.observe(hero);
    window.addEventListener("scroll", actualizarScroll, { passive: true });
    window.addEventListener("resize", actualizarScroll, { passive: true });
    actualizarScroll();
  }

  // Revelado progresivo por capas (efecto impresión 3D) con IntersectionObserver y stagger por columna
  const observadorCapas = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const el = entrada.target;
        el.classList.add("en-vista");
        observadorCapas.unobserve(el);
        const delayMs = parseInt(el.style.getPropertyValue("--reveal-delay") || "0", 10);
        setTimeout(() => el.classList.add("listo"), 600 + delayMs);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  function registrarCapa(el, delayMs = 0) {
    if (!el || el.classList.contains("en-vista")) return;
    el.classList.add("capa-reveal");
    el.style.setProperty("--reveal-delay", `${delayMs}ms`);
    observadorCapas.observe(el);
  }

  function observarProductos() {
    document.querySelectorAll("#grilla .producto").forEach((card, i) => {
      registrarCapa(card, (i % 4) * 70);
    });
  }

  function iniciarReveladoCapas() {
    // Títulos y notas de sección (excepto pedidos a medida que lleva su propio stagger de 3 pasos)
    document.querySelectorAll(".titulo-seccion, .nota-precios").forEach((el) => {
      if (el.closest("#pedidos-a-medida")) return;
      registrarCapa(el, 0);
    });

    // Tarjetas de Especial Fiestas (stagger 0, 70, 140, 210ms)
    document.querySelectorAll(".fiesta-card").forEach((card, i) => {
      registrarCapa(card, (i % 4) * 70);
    });

    // Tarjetas de Combos & Promos (stagger 0, 70, 140ms)
    document.querySelectorAll(".combo-card").forEach((card, i) => {
      registrarCapa(card, (i % 3) * 70);
    });

    // Remate escalonado en 3 pasos para "pedidos a medida" (0ms, 90ms, 180ms)
    registrarCapa($("#pedidos-a-medida .titulo-seccion"), 0);
    registrarCapa($("#pedidos-a-medida p"), 90);
    registrarCapa($("#pedidos-a-medida .btn-consulta"), 180);

    observarProductos();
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

  // Modo Slicer (cama de impresión 3D + coordenadas CAD en vivo en PC)
  const btnSlicer = $("#btn-slicer");
  const slicerCoords = $("#slicer-coords");

  if (btnSlicer) {
    btnSlicer.addEventListener("click", () => {
      const activo = document.body.classList.toggle("slicer-mode");
      btnSlicer.setAttribute("aria-pressed", String(activo));
      btnSlicer.innerHTML = activo
        ? '[ <span class="slicer-dot" aria-hidden="true"></span> MODO CATÁLOGO ]'
        : "[ MODO SLICER ]";
    });
  }

  if (slicerCoords) {
    window.addEventListener("mousemove", (e) => {
      if (!document.body.classList.contains("slicer-mode") || window.innerWidth <= 768) return;
      const x = e.clientX.toFixed(1).padStart(5, "0");
      const y = e.clientY.toFixed(1).padStart(5, "0");
      slicerCoords.textContent = `X: ${x}   Y: ${y}   Z: 0.20mm`;
    }, { passive: true });
  }

  // Intro rápida de impresión 3D capa por capa (1.3s totales)
  function iniciarIntro3D() {
    const intro = $("#krea-intro");
    const logoImpreso = $("#intro-logo-impreso");
    const extrusor = $("#intro-extrusor");
    const telemetria = $("#intro-telemetria");
    if (!intro) return;

    const finalizarIntro = () => {
      document.body.classList.remove("intro-bloqueo");
      intro.classList.add("salir");
      setTimeout(() => intro.classList.add("oculto"), 580);
    };

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.body.classList.remove("intro-bloqueo");
      intro.classList.add("oculto");
      return;
    }

    const duracionImpresion = 1100;
    const inicio = performance.now();
    let salidaDisparada = false;

    const dispararSalida = () => {
      if (salidaDisparada) return;
      salidaDisparada = true;
      if (logoImpreso) logoImpreso.style.clipPath = "inset(0% 0 0 0)";
      if (extrusor) {
        extrusor.style.bottom = "100%";
        extrusor.classList.add("listo");
      }
      if (telemetria) telemetria.textContent = "Z: 12.0mm  ·  100%";
      setTimeout(finalizarIntro, 200);
    };

    function paso(ahora) {
      const progreso = Math.min(1, (ahora - inicio) / duracionImpresion);
      // Pequeños escalones sutiles de 24 capas para simular la extrusión 3D
      const capa = Math.floor(progreso * 24) / 24;
      const avance = progreso >= 1 ? 1 : capa;

      if (logoImpreso) logoImpreso.style.clipPath = `inset(${((1 - avance) * 100).toFixed(1)}% 0 0 0)`;
      if (extrusor) extrusor.style.bottom = `${(avance * 100).toFixed(1)}%`;
      if (telemetria) {
        const z = (avance * 12).toFixed(1);
        const pct = Math.round(avance * 100);
        telemetria.textContent = `Z: ${z}mm  ·  ${pct}%`;
      }

      if (progreso < 1) {
        requestAnimationFrame(paso);
      } else {
        dispararSalida();
      }
    }

    requestAnimationFrame(paso);
    // Respaldo de seguridad si la pestaña se abrió en segundo plano
    setTimeout(dispararSalida, 1400);
  }

  iniciarIntro3D();
  renderCategorias();
  renderProductos();
  renderCombos();
  iniciarReveladoCapas();
})();
