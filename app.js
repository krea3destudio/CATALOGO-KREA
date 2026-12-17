(() => {
  const $ = (sel) => document.querySelector(sel);
  const formatoPrecio = new Intl.NumberFormat("es-AR", {
    style: "currency", currency: NEGOCIO.moneda, maximumFractionDigits: 0,
  });
  const precioHTML = (p) => (p.precio > 0 ? formatoPrecio.format(p.precio) : "CONSULTAR");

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
    <div class="pie-enlaces">
      <a href="mailto:${escapar(NEGOCIO.email)}" id="copiar-mail" class="pie-mail" title="Copiar correo">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        <span>${escapar(NEGOCIO.email)}</span>
      </a>
      <span aria-hidden="true">·</span>
      <a href="${escapar(NEGOCIO.instagramUrl)}" target="_blank" rel="noopener noreferrer">${escapar(NEGOCIO.instagram)}</a>
      <span aria-hidden="true">·</span>
      <a href="${escapar(NEGOCIO.link)}">consultá tu pedido</a>
    </div>`;

  function imagenHTML(p, esClaro) {
    const alt = !p.imagen && esClaro ? " alt" : "";
    const conFoto = p.imagen ? " con-foto" : "";
    const claro = p.imagen && esClaro ? " fondo-claro" : "";
    const contenido = p.imagen
      ? `<img src="${escapar(p.imagen)}" alt="${escapar(p.nombre)}" loading="lazy"><span class="firma">krea3d</span>`
      : `<span class="firma">krea3d</span><span class="texto-placeholder">${escapar(p.nombre.toLowerCase())}</span>`;
    return `<div class="imagen${alt}${conFoto}${claro}">${contenido}${p.destacado ? '<span class="etiqueta">destacado</span>' : ""}</div>`;
  }

  function renderCategorias() {
    const nombres = ["todos", ...CATEGORIAS];
    $("#categorias").innerHTML = nombres.map((c) => {
      const cant = c === "todos" ? PRODUCTOS.length : PRODUCTOS.filter((p) => p.categoria === c).length;
      const esNavidad = c === "especial navidad";
      const etiqueta = esNavidad ? "ESPECIAL NAVIDAD" : c;
      const clases = `chip${esNavidad ? " chip-navidad" : ""}${c === estado.categoria ? " activo" : ""}`;
      return `<button class="${clases}" data-cat="${escapar(c)}">${escapar(etiqueta)} (${cant})</button>`;
    }).join("");
  }

  function filtrar() {
    const q = estado.busqueda.trim().toLowerCase();
    const lista = PRODUCTOS.filter((p) =>
      (estado.categoria === "todos" || p.categoria === estado.categoria) &&
      (!q || [p.nombre, p.descripcion, p.material, p.categoria].join(" ").toLowerCase().includes(q))
    );
    const ordenes = {
      "destacados": (a, b) => (b.destacado === true) - (a.destacado === true),
      "precio-asc": (a, b) => {
        if (a.precio <= 0 && b.precio <= 0) return 0;
        if (a.precio <= 0) return 1;
        if (b.precio <= 0) return -1;
        return a.precio - b.precio;
      },
      "precio-desc": (a, b) => {
        if (a.precio <= 0 && b.precio <= 0) return 0;
        if (a.precio <= 0) return 1;
        if (b.precio <= 0) return -1;
        return b.precio - a.precio;
      },
      "nombre": (a, b) => a.nombre.localeCompare(b.nombre, "es"),
    };
    return lista.sort(ordenes[estado.orden]);
  }

  function intercalarPorFondo(lista) {
    // Reordena sutilmente cuando hay fotos del mismo color seguidas (solo en modo destacados)
    const claros = [];
    const naranjas = [];
    const placeholders = [];
    lista.forEach((p) => {
      if (!p.imagen) placeholders.push(p);
      else if (p.fondoClaro) claros.push(p);
      else naranjas.push(p);
    });
    const res = [];
    let esperarClaro = naranjas.length === 0 && claros.length > 0;
    while (claros.length || naranjas.length || placeholders.length) {
      if (esperarClaro) {
        if (claros.length) res.push(claros.shift());
        else if (placeholders.length) res.push(placeholders.shift());
        else res.push(naranjas.shift());
      } else {
        if (naranjas.length) res.push(naranjas.shift());
        else if (placeholders.length) res.push(placeholders.shift());
        else res.push(claros.shift());
      }
      esperarClaro = !esperarClaro;
    }
    return res;
  }

  function renderProductos() {
    let lista = filtrar();
    if (estado.orden === "destacados") lista = intercalarPorFondo(lista);
    $("#contador").textContent = `${lista.length} producto${lista.length === 1 ? "" : "s"}`;
    $("#vacio").hidden = lista.length > 0;

    let prevClaro = true; // para que el primero placeholder arranque en naranja
    $("#grilla").innerHTML = lista.map((p) => {
      const esClaro = p.imagen ? Boolean(p.fondoClaro) : !prevClaro;
      prevClaro = esClaro;
      const prodIdx = PRODUCTOS.indexOf(p);
      const btnAdd = p.precio > 0
        ? `<button type="button" class="btn-add-card" data-add-prod="${prodIdx}">+ carrito</button>`
        : "";
      return `
      <article class="producto" data-id="${prodIdx}" data-claro="${esClaro ? "1" : "0"}" tabindex="0">
        ${imagenHTML(p, esClaro)}
        <div class="info">
          <span class="cat">${escapar(p.categoria)}</span>
          <h3>${escapar(p.nombre)}</h3>
          <span class="material">${escapar(p.material)}</span>
          <div class="info-pie">
            <span class="precio">${precioHTML(p)}</span>
            ${btnAdd}
          </div>
        </div>
      </article>`;
    }).join("");
    if (typeof observarProductos === "function") observarProductos();
  }

  function abrirModal(id, esClaro) {
    const p = PRODUCTOS[id];
    const btnCarritoModal = p.precio > 0
      ? `<button type="button" class="btn-add-modal" data-add-prod="${id}">Agregar al carrito</button>`
      : "";
    $("#modal-contenido").innerHTML = `
      <div class="modal-cuerpo">
        ${imagenHTML(p, Boolean(esClaro))}
        <div class="detalle">
          <span class="cat">${escapar(p.categoria)}</span>
          <h2>${escapar(p.nombre)}</h2>
          <p>${escapar(p.descripcion)}</p>
          <dl>
            <dt>material</dt><dd>${escapar(p.material)}</dd>
            <dt>medidas</dt><dd>${escapar(p.medidas)}</dd>
          </dl>
          <div class="detalle-pie">
            <span class="precio">${precioHTML(p)}</span>
            <div class="detalle-acciones">
              ${btnCarritoModal}
              <a class="combo-accion" href="${escapar(linkDmProducto(p.nombre))}" target="_blank" rel="noopener noreferrer">consultar →</a>
            </div>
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
    if (e.target.closest("[data-add-prod]")) return;
    const card = e.target.closest(".producto");
    if (card) abrirModal(card.dataset.id, card.dataset.claro === "1");
  });
  $("#grilla").addEventListener("keydown", (e) => {
    const card = e.target.closest(".producto");
    if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirModal(card.dataset.id, card.dataset.claro === "1"); }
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

    // Remate escalonado para "pedidos a medida" (0ms, 90ms, 180ms)
    registrarCapa($("#pedidos-a-medida .titulo-seccion"), 0);
    registrarCapa($("#pedidos-a-medida p"), 90);
    registrarCapa($(".configurador-grid"), 180);

    // Sección "quiénes somos"
    registrarCapa($("#quienes-somos .quienes-bajada"), 60);
    document.querySelectorAll(".equipo-card").forEach((card, i) => {
      registrarCapa(card, (i % 4) * 70);
    });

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
    const enlaceMail = e.target.closest("#copiar-mail");
    if (enlaceMail) {
      e.preventDefault();
      const mail = NEGOCIO.email || "krea3d.estudio@gmail.com";
      copiarAlPortapapeles(mail);
      mostrarToast(`✓ Mail copiado: ${mail}`);
      return;
    }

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

  // Parser liviano de archivos .STL (binario y ASCII) -> THREE.BufferGeometry
  function parseSTL(buffer) {
    const view = new DataView(buffer);
    let esBinario = false;
    if (buffer.byteLength >= 84) {
      const triCount = view.getUint32(80, true);
      if (84 + triCount * 50 === buffer.byteLength) esBinario = true;
    }

    const geometry = new THREE.BufferGeometry();

    if (esBinario) {
      const triCount = view.getUint32(80, true);
      const positions = new Float32Array(triCount * 9);
      let offset = 84;
      for (let i = 0; i < triCount; i++) {
        offset += 12; // saltar normal (recalculamos con computeVertexNormals)
        for (let v = 0; v < 3; v++) {
          const base = i * 9 + v * 3;
          positions[base] = view.getFloat32(offset, true);
          positions[base + 1] = view.getFloat32(offset + 4, true);
          positions[base + 2] = view.getFloat32(offset + 8, true);
          offset += 12;
        }
        offset += 2; // attribute byte count
      }
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    } else {
      const texto = new TextDecoder().decode(buffer);
      const verts = [];
      const regex = /vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)/g;
      let match;
      while ((match = regex.exec(texto)) !== null) {
        verts.push(parseFloat(match[1]), parseFloat(match[2]), parseFloat(match[3]));
      }
      if (verts.length < 9) throw new Error("STL vacío o inválido");
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    }

    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    return geometry;
  }

  // Parser de archivos .3MF (con soporte multicolor: basematerials, colorgroup, sub-modelos y Bambu/OrcaSlicer)
  function parseColorHex3MF(hexStr) {
    if (!hexStr || typeof hexStr !== "string") return null;
    const clean = hexStr.trim().replace(/^#/, "");
    if (clean.length < 6) return null;
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
    return [r, g, b];
  }

  function parseTransform3MF(str) {
    const mat = new THREE.Matrix4();
    if (!str) return mat;
    const n = str.trim().split(/\s+/).map(Number);
    if (n.length !== 12 || n.some(Number.isNaN)) return mat;
    // 3MF affine matrix (4x3 row-major) -> Three.js Matrix4 (set takes row-major)
    mat.set(
      n[0], n[3], n[6], n[9],
      n[1], n[4], n[7], n[10],
      n[2], n[5], n[8], n[11],
      0, 0, 0, 1
    );
    return mat;
  }

  // Decodificador de atributo paint_color de Bambu Studio / OrcaSlicer / PrusaSlicer -> índice 1-based de extrusor
  function decodePaintColorExtruder(hexStr) {
    if (!hexStr || typeof hexStr !== "string") return 0;
    const s = hexStr.trim();
    if (!s) return 0;
    // En formato Prusa/Bambu cada carácter hex es un nibble (4 bits) leído de derecha a izquierda en el árbol de subdivisión
    // Para un triángulo pintado entero (sin subdivisión): bits bajos = 00, bits altos = 01 (ext 1), 10 (ext 2), 11 (ext >= 3 -> nibble siguiente + 3)
    const nibbles = [];
    for (let i = s.length - 1; i >= 0; i--) {
      const v = parseInt(s[i], 16);
      if (!Number.isNaN(v)) nibbles.push(v);
    }
    if (!nibbles.length) return 0;

    // Recorremos el primer nodo hoja del árbol MMU para obtener el color dominante del triángulo
    let idx = 0;
    for (let guard = 0; guard < 16 && idx < nibbles.length; guard++) {
      const n = nibbles[idx++];
      const splitSides = n & 3;
      if (splitSides === 0) {
        const state = (n >> 2) & 3;
        if (state === 0) return 0; // sin pintar (usa color del objeto)
        if (state < 3) return state; // extrusor 1 o 2
        if (idx < nibbles.length) return nibbles[idx] + 3; // extrusor 3..18
        return 3;
      }
      // Si está subdividido, el siguiente nibble pertenece al primer sub-triángulo (continuamos el bucle)
    }
    return 0;
  }

  function parse3MF(buffer, fallbackHex) {
    if (typeof fflate === "undefined" || !fflate.unzipSync) {
      throw new Error("Descompresor 3MF no disponible");
    }
    const zip = fflate.unzipSync(new Uint8Array(buffer));
    const decoder = new TextDecoder("utf-8");

    // Mapa normalizado de rutas en minúsculas -> Uint8Array
    const archivos = {};
    Object.keys(zip).forEach((k) => {
      archivos[k.replace(/^\/+/, "").toLowerCase()] = zip[k];
    });

    // 1) Leer paleta de colores de filamentos desde Bambu Studio / OrcaSlicer / PrusaSlicer
    let filamentColors = [];
    const projCfg = archivos["metadata/project_settings.config"];
    if (projCfg) {
      try {
        const json = JSON.parse(decoder.decode(projCfg));
        const arr = json.filament_colour || json.filament_color;
        if (Array.isArray(arr)) {
          filamentColors = arr.map(parseColorHex3MF);
        }
      } catch (_) {}
    }

    // Respaldo: Metadata/slice_info.config (<filament id="1" color="#RRGGBB" />) muy común en MakerWorld / Bambu
    const sliceCfg = archivos["metadata/slice_info.config"];
    if (sliceCfg) {
      try {
        const xmlSlice = new DOMParser().parseFromString(decoder.decode(sliceCfg), "application/xml");
        const filElems = xmlSlice.getElementsByTagName("filament");
        for (let i = 0; i < filElems.length; i++) {
          const fe = filElems[i];
          const fid = parseInt(fe.getAttribute("id"), 10);
          const rgb = parseColorHex3MF(fe.getAttribute("color"));
          if (fid > 0 && rgb && !filamentColors[fid - 1]) {
            filamentColors[fid - 1] = rgb;
          }
        }
      } catch (_) {}
    }

    // Respaldo adicional: Metadata/filament_settings_*.config
    Object.keys(archivos).forEach((k) => {
      const m = k.match(/^metadata\/filament_settings_(\d+)\.config$/);
      if (!m) return;
      const idx = parseInt(m[1], 10) - 1;
      if (idx >= 0 && !filamentColors[idx]) {
        try {
          const json = JSON.parse(decoder.decode(archivos[k]));
          const arr = json.filament_colour || json.filament_color;
          const val = Array.isArray(arr) ? arr[0] : arr;
          const rgb = parseColorHex3MF(val);
          if (rgb) filamentColors[idx] = rgb;
        } catch (_) {}
      }
    });

    // 2) Leer asignación de extrusor por objeto y por parte desde Metadata/model_settings.config (sin :scope)
    const extruderByKey = new Map();
    const modelCfg = archivos["metadata/model_settings.config"];
    if (modelCfg) {
      try {
        const xmlCfg = new DOMParser().parseFromString(decoder.decode(modelCfg), "application/xml");
        const objElems = xmlCfg.getElementsByTagName("object");
        for (let i = 0; i < objElems.length; i++) {
          const objEl = objElems[i];
          const oid = objEl.getAttribute("id");
          let objExt = 0;
          for (let c = 0; c < objEl.children.length; c++) {
            const ch = objEl.children[c];
            const ln = (ch.localName || ch.tagName).toLowerCase();
            if (ln === "metadata" && ch.getAttribute("key") === "extruder") {
              objExt = parseInt(ch.getAttribute("value"), 10) || 0;
            }
          }
          if (oid && objExt) extruderByKey.set(`obj:${oid}`, objExt);

          for (let c = 0; c < objEl.children.length; c++) {
            const ch = objEl.children[c];
            if ((ch.localName || ch.tagName).toLowerCase() !== "part") continue;
            const pid = ch.getAttribute("id");
            let pExt = objExt;
            for (let m = 0; m < ch.children.length; m++) {
              const me = ch.children[m];
              if ((me.localName || me.tagName).toLowerCase() === "metadata" && me.getAttribute("key") === "extruder") {
                pExt = parseInt(me.getAttribute("value"), 10) || pExt;
              }
            }
            if (oid && pid && pExt) {
              extruderByKey.set(`${oid}:${pid}`, pExt);
              if (!extruderByKey.has(`part:${pid}`)) extruderByKey.set(`part:${pid}`, pExt);
            }
          }
        }
      } catch (_) {}
    }

    const defaultRgb = (filamentColors[0]) || parseColorHex3MF(fallbackHex) || [0.85, 0.32, 0.18];
    if (filamentColors[0]) {
      // Si el archivo trae colores de filamento definidos, los usamos como base
    }
    const parsedModels = new Map();

    function cargarModeloXml(rutaRel) {
      const key = rutaRel.replace(/^\/+/, "").toLowerCase();
      if (parsedModels.has(key)) return parsedModels.get(key);
      const raw = archivos[key];
      if (!raw) return null;

      const xml = new DOMParser().parseFromString(decoder.decode(raw), "application/xml");
      const palettes = new Map();
      const objects = new Map();

      const allElems = xml.getElementsByTagName("*");
      for (let i = 0; i < allElems.length; i++) {
        const el = allElems[i];
        const ln = (el.localName || el.tagName).toLowerCase();
        if (ln === "basematerials") {
          const pid = el.getAttribute("id");
          const list = [];
          for (let c = 0; c < el.children.length; c++) {
            const ch = el.children[c];
            if ((ch.localName || ch.tagName).toLowerCase() === "base") {
              list.push(parseColorHex3MF(ch.getAttribute("displaycolor")));
            }
          }
          if (pid) palettes.set(pid, list);
        } else if (ln === "colorgroup") {
          const pid = el.getAttribute("id");
          const list = [];
          for (let c = 0; c < el.children.length; c++) {
            const ch = el.children[c];
            if ((ch.localName || ch.tagName).toLowerCase() === "color") {
              list.push(parseColorHex3MF(ch.getAttribute("color")));
            }
          }
          if (pid) palettes.set(pid, list);
        } else if (ln === "object") {
          const oid = el.getAttribute("id");
          if (oid) objects.set(oid, el);
        }
      }

      const info = { xml, palettes, objects };
      parsedModels.set(key, info);
      return info;
    }

    let mainModelPath = "3d/3dmodel.model";
    if (!archivos[mainModelPath]) {
      const found = Object.keys(archivos).find((k) => k.endsWith(".model"));
      if (!found) throw new Error("No se encontró geometría .model dentro del 3MF");
      mainModelPath = found;
    }

    const mainModel = cargarModeloXml(mainModelPath);
    const positions = [];
    const colors = [];
    let tieneColoresPropios = false;
    const vTmp = new THREE.Vector3();

    function resolverColor(palettes, pid, pindex, fallbackRgb) {
      if (pid != null && pindex != null && palettes.has(pid)) {
        const arr = palettes.get(pid);
        const rgb = arr[Number(pindex)];
        if (rgb) {
          tieneColoresPropios = true;
          return rgb;
        }
      }
      return fallbackRgb;
    }

    function obtenerColorExtrusor(extNum) {
      if (extNum > 0 && filamentColors[extNum - 1]) {
        tieneColoresPropios = true;
        return filamentColors[extNum - 1];
      }
      return null;
    }

    function procesarObjeto(modelInfo, objectId, matrizAcum, inheritedRgb, parentObjId) {
      if (!modelInfo || !modelInfo.objects.has(objectId)) return;
      const objEl = modelInfo.objects.get(objectId);

      // Resolver color por objeto / parte (3MF estándar o Bambu/OrcaSlicer extruder)
      let objRgb = inheritedRgb;
      const objPid = objEl.getAttribute("pid");
      const objPidx = objEl.getAttribute("pindex");
      if (objPid && objPidx != null) {
        objRgb = resolverColor(modelInfo.palettes, objPid, objPidx, objRgb);
      } else {
        const extNum =
          (parentObjId && extruderByKey.get(`${parentObjId}:${objectId}`)) ||
          extruderByKey.get(`obj:${objectId}`) ||
          extruderByKey.get(`part:${objectId}`) ||
          0;
        const extRgb = obtenerColorExtrusor(extNum);
        if (extRgb) objRgb = extRgb;
      }

      for (let i = 0; i < objEl.children.length; i++) {
        const ch = objEl.children[i];
        const ln = (ch.localName || ch.tagName).toLowerCase();
        if (ln === "mesh") {
          const verts = [];
          let trisEl = null;
          for (let m = 0; m < ch.children.length; m++) {
            const sub = ch.children[m];
            const sln = (sub.localName || sub.tagName).toLowerCase();
            if (sln === "vertices") {
              for (let vi = 0; vi < sub.children.length; vi++) {
                const ve = sub.children[vi];
                verts.push(
                  parseFloat(ve.getAttribute("x")) || 0,
                  parseFloat(ve.getAttribute("y")) || 0,
                  parseFloat(ve.getAttribute("z")) || 0
                );
              }
            } else if (sln === "triangles") {
              trisEl = sub;
            }
          }
          if (!trisEl || verts.length < 9) continue;

          for (let ti = 0; ti < trisEl.children.length; ti++) {
            const te = trisEl.children[ti];
            const i1 = parseInt(te.getAttribute("v1"), 10);
            const i2 = parseInt(te.getAttribute("v2"), 10);
            const i3 = parseInt(te.getAttribute("v3"), 10);
            if (Number.isNaN(i1) || Number.isNaN(i2) || Number.isNaN(i3)) continue;

            // 1) Pintado por triángulo de Bambu Studio / OrcaSlicer / PrusaSlicer (paint_color)
            const paintAttr = te.getAttribute("paint_color") || te.getAttribute("mmu_segmentation");
            let triBaseRgb = objRgb;
            if (paintAttr) {
              const pExt = decodePaintColorExtruder(paintAttr);
              const pRgb = obtenerColorExtrusor(pExt);
              if (pRgb) triBaseRgb = pRgb;
            }

            // 2) Colores estándar 3MF por triángulo (pid / p1 / p2 / p3)
            const tPid = te.getAttribute("pid") || objPid;
            const p1 = te.getAttribute("p1");
            const p2 = te.getAttribute("p2");
            const p3 = te.getAttribute("p3");

            const c1 = resolverColor(modelInfo.palettes, tPid, p1 != null ? p1 : objPidx, triBaseRgb);
            const c2 = resolverColor(modelInfo.palettes, tPid, p2 != null ? p2 : (p1 != null ? p1 : objPidx), triBaseRgb);
            const c3 = resolverColor(modelInfo.palettes, tPid, p3 != null ? p3 : (p1 != null ? p1 : objPidx), triBaseRgb);

            const idxs = [i1, i2, i3];
            const cols = [c1, c2, c3];
            for (let k = 0; k < 3; k++) {
              const b = idxs[k] * 3;
              vTmp.set(verts[b], verts[b + 1], verts[b + 2]).applyMatrix4(matrizAcum);
              positions.push(vTmp.x, vTmp.y, vTmp.z);
              colors.push(cols[k][0], cols[k][1], cols[k][2]);
            }
          }
        } else if (ln === "components") {
          for (let ci = 0; ci < ch.children.length; ci++) {
            const comp = ch.children[ci];
            if ((comp.localName || comp.tagName).toLowerCase() !== "component") continue;
            const cid = comp.getAttribute("objectid");
            const cPath =
              comp.getAttribute("p:path") ||
              comp.getAttribute("path") ||
              (comp.getAttributeNS && comp.getAttributeNS("http://schemas.microsoft.com/3dmanufacturing/production/2015/06", "path"));
            const cMat = parseTransform3MF(comp.getAttribute("transform"));
            const nextMat = new THREE.Matrix4().multiplyMatrices(matrizAcum, cMat);
            const targetModel = cPath ? cargarModeloXml(cPath) : modelInfo;
            procesarObjeto(targetModel, cid, nextMat, objRgb, objectId);
          }
        }
      }
    }

    const buildItems = [];
    const allMain = mainModel.xml.getElementsByTagName("*");
    for (let i = 0; i < allMain.length; i++) {
      if ((allMain[i].localName || allMain[i].tagName).toLowerCase() === "item") {
        buildItems.push(allMain[i]);
      }
    }

    if (buildItems.length > 0) {
      buildItems.forEach((item) => {
        const oid = item.getAttribute("objectid");
        const mat = parseTransform3MF(item.getAttribute("transform"));
        procesarObjeto(mainModel, oid, mat, defaultRgb, null);
      });
    } else {
      mainModel.objects.forEach((_, oid) => {
        procesarObjeto(mainModel, oid, new THREE.Matrix4(), defaultRgb, null);
      });
    }

    if (positions.length < 9) throw new Error("3MF sin triángulos válidos");

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    if (tieneColoresPropios) {
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    }
    // 3MF usa Z hacia arriba -> rotamos -90° en X para que quede derecho en Three.js (Y hacia arriba)
    geometry.rotateX(-Math.PI / 2);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();

    return { geometry, tieneColoresPropios };
  }

  // Mini Configurador 3D interactivo (Three.js + carga de .STL + enlace dinámico a Instagram DM)
  function iniciarConfigurador3D() {
    const visorEl = $("#visor-3d");
    const visorWrap = $("#visor-3d-wrap");
    const dropzone = $("#stl-dropzone");
    const stlInput = $("#stl-input");
    const stlPrompt = $("#stl-prompt");
    const stlEstado = $("#stl-estado");
    const stlNombre = $("#stl-nombre");
    const stlReset = $("#stl-reset");
    const btnPedido = $("#btn-pedido-medida");
    const colorNombreEl = $("#cfg-color-nombre");
    if (!visorEl) return;

    const cfg = {
      material: "PLA",
      color: "Terracota",
      hex: "#D8522E",
      tamano: "Mediano (10–20 cm)",
      scale: 1,
      archivoStl: "",
    };

    const acabados = {
      PLA: { roughness: 0.78, metalness: 0.04 },
      PETG: { roughness: 0.34, metalness: 0.14 },
    };

    function actualizarEnlacePedido() {
      if (!btnPedido) return;
      const base = NEGOCIO.igDmBase || "https://ig.me/m/krea3d.estudio";
      const extraArchivo = cfg.archivoStl ? `, Archivo: ${cfg.archivoStl}` : "";
      const msg = `Hola! Quiero consultar por un presupuesto para una impresión 3D a medida — Material: ${cfg.material}, Color: ${cfg.color}, Tamaño: ${cfg.tamano}${extraArchivo}.`;
      btnPedido.href = `${base}?text=${encodeURIComponent(msg)}`;
    }

    // Three.js scene
    let matPieza = null;
    let matMulticolor = null;
    let targetColor = null;
    let targetRoughness = acabados.PLA.roughness;
    let targetMetalness = acabados.PLA.metalness;
    let targetScale = 1;
    let cargarModeloUsuario = null;
    let restaurarModeloDemo = null;
    let aplicarColorOverride = null;

    if (typeof THREE !== "undefined") {
      const scene = new THREE.Scene();
      const wInit = visorEl.clientWidth || 400;
      const hInit = visorEl.clientHeight || 300;
      const pivot = new THREE.Vector3(0, 0.65, 0);
      const baseCamDir = new THREE.Vector3(0.75, 0.85, 4.8).normalize();
      const DIST_INICIAL = 4.9;
      let camDist = DIST_INICIAL;
      let targetCamDist = DIST_INICIAL;

      const camera = new THREE.PerspectiveCamera(36, wInit / hInit, 0.1, 100);
      camera.position.copy(pivot).addScaledVector(baseCamDir, camDist);
      camera.lookAt(pivot);
      camera.updateMatrixWorld();

      // Ejes de pantalla para rotación trackball libre (sin gimbal lock ni inversión al quedar boca abajo)
      const camRight = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      const camUp = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
      const axisWorldY = new THREE.Vector3(0, 1, 0);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(wInit, hInit);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      visorEl.appendChild(renderer.domElement);

      // Iluminación limpia de estudio arquitectónico
      scene.add(new THREE.AmbientLight(0xffffff, 0.72));
      const keyLight = new THREE.DirectionalLight(0xfff7ee, 0.95);
      keyLight.position.set(4, 6.5, 4.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 512;
      keyLight.shadow.mapSize.height = 512;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xeef2ff, 0.4);
      rimLight.position.set(-4, -2, -3.5);
      scene.add(rimLight);

      // Sombra suave debajo del área de rotación libre
      const suelo = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 12),
        new THREE.ShadowMaterial({ opacity: 0.1 })
      );
      suelo.rotation.x = -Math.PI / 2;
      suelo.position.y = -0.55;
      suelo.receiveShadow = true;
      scene.add(suelo);

      // Materiales dinámicos (monocolor y multicolor para .3MF con colores embebidos)
      targetColor = new THREE.Color(cfg.hex);
      matPieza = new THREE.MeshStandardMaterial({
        color: targetColor.clone(),
        roughness: targetRoughness,
        metalness: targetMetalness,
      });
      matMulticolor = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: targetRoughness,
        metalness: targetMetalness,
      });

      const grupo = new THREE.Group();
      grupo.position.copy(pivot);

      // Logo tipográfico KREA en 3D (k invertida, r, e, Λ) extruido con biseles reales
      function crearLogoKrea3D(material) {
        const logoGroup = new THREE.Group();
        const extrudeOpts = {
          depth: 38,
          bevelEnabled: true,
          bevelThickness: 3.5,
          bevelSize: 2.4,
          bevelSegments: 3,
          curveSegments: 32,
        };

        // 1) K invertida (brazo diagonal a la izquierda + asta vertical a la derecha)
        const kShape = new THREE.Shape();
        kShape.moveTo(100, 0);
        kShape.lineTo(136, 0);
        kShape.lineTo(136, 158);
        kShape.lineTo(100, 158);
        kShape.lineTo(100, 96);
        kShape.lineTo(36, 158);
        kShape.lineTo(0, 158);
        kShape.lineTo(74, 79);
        kShape.lineTo(0, 0);
        kShape.lineTo(36, 0);
        kShape.lineTo(100, 62);
        kShape.closePath();

        // 2) r geométrica
        const rShape = new THREE.Shape();
        rShape.moveTo(146, 0);
        rShape.lineTo(174, 0);
        rShape.lineTo(174, 96);
        rShape.quadraticCurveTo(174, 130, 214, 130);
        rShape.lineTo(214, 158);
        rShape.quadraticCurveTo(186, 158, 174, 138);
        rShape.lineTo(174, 158);
        rShape.lineTo(146, 158);
        rShape.closePath();

        // 3) e geométrica con abertura inferior derecha y hueco superior
        const eShape = new THREE.Shape();
        const cx = 282, cy = 79, rx = 74, ry = 79, irx = 51, iry = 56;
        const aGap = -0.62; // abertura inferior derecha (~-35°)
        eShape.absellipse(cx, cy, rx, ry, 0, Math.PI * 2 + aGap, false, 0);
        const ixEnd = cx + Math.cos(aGap) * irx;
        const iyEnd = cy + Math.sin(aGap) * iry;
        eShape.lineTo(ixEnd, iyEnd);
        eShape.absellipse(cx, cy, irx, iry, Math.PI * 2 + aGap, Math.PI, true, 0);
        eShape.lineTo(cx + rx, cy);
        eShape.closePath();

        const eHole = new THREE.Path();
        eHole.moveTo(cx + irx, cy + 12);
        eHole.absellipse(cx, cy, irx, iry, 0.22, Math.PI - 0.22, false, 0);
        eHole.lineTo(cx + irx, cy + 12);
        eHole.closePath();
        eShape.holes.push(eHole);

        // 4) Λ (A sin barra horizontal)
        const aShape = new THREE.Shape();
        aShape.moveTo(352, 0);
        aShape.lineTo(380, 0);
        aShape.lineTo(418, 108);
        aShape.lineTo(456, 0);
        aShape.lineTo(484, 0);
        aShape.lineTo(432, 158);
        aShape.lineTo(404, 158);
        aShape.closePath();

        const escala = 2.65 / 484;
        [kShape, rShape, eShape, aShape].forEach((sh) => {
          const geo = new THREE.ExtrudeGeometry(sh, extrudeOpts);
          geo.translate(-242, -79, -19);
          geo.scale(escala, escala, escala);
          geo.computeVertexNormals();
          const mesh = new THREE.Mesh(geo, material);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          logoGroup.add(mesh);
        });

        return logoGroup;
      }

      const modeloDemo = crearLogoKrea3D(matPieza);
      grupo.add(modeloDemo);
      scene.add(grupo);

      const initialQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04, 0.08, 0));
      grupo.quaternion.copy(initialQuat);

      let meshStlActual = null;
      let centrando = false;

      cargarModeloUsuario = (arrayBuffer, ext) => {
        let geometry;
        let usarMulticolor = false;

        if (ext === "3mf") {
          const res3mf = parse3MF(arrayBuffer, cfg.hex);
          geometry = res3mf.geometry;
          usarMulticolor = res3mf.tieneColoresPropios;
        } else {
          geometry = parseSTL(arrayBuffer);
        }

        geometry.center();
        geometry.computeBoundingBox();

        const size = new THREE.Vector3();
        geometry.boundingBox.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const escalaBase = 2.05 / maxDim;

        if (meshStlActual) {
          grupo.remove(meshStlActual);
          meshStlActual.geometry.dispose();
        }
        modeloDemo.visible = false;

        meshStlActual = new THREE.Mesh(geometry, usarMulticolor ? matMulticolor : matPieza);
        meshStlActual.scale.setScalar(escalaBase);
        meshStlActual.position.set(0, 0, 0);
        meshStlActual.castShadow = true;
        meshStlActual.receiveShadow = true;
        grupo.add(meshStlActual);

        return usarMulticolor;
      };

      aplicarColorOverride = () => {
        if (meshStlActual && meshStlActual.material === matMulticolor) {
          meshStlActual.material = matPieza;
        }
      };

      restaurarModeloDemo = () => {
        if (meshStlActual) {
          grupo.remove(meshStlActual);
          meshStlActual.geometry.dispose();
          meshStlActual = null;
        }
        modeloDemo.visible = true;
      };

      // Trackball libre 360° con Cuaterniones + inercia suave + zoom (rueda y pinch con 2 dedos)
      const punteros = new Map();
      let velX = 0;
      let velY = 0;
      let prevPinchDist = 0;
      const qDeltaY = new THREE.Quaternion();
      const qDeltaX = new THREE.Quaternion();
      const qAuto = new THREE.Quaternion();

      function aplicarRotacionTrackball(rx, ry) {
        qDeltaY.setFromAxisAngle(camUp, rx);
        qDeltaX.setFromAxisAngle(camRight, ry);
        grupo.quaternion.premultiply(qDeltaY).premultiply(qDeltaX).normalize();
      }

      function distanciaPinch() {
        const pts = Array.from(punteros.values());
        return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }

      visorEl.addEventListener("pointerdown", (e) => {
        centrando = false;
        punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (visorEl.setPointerCapture) {
          try { visorEl.setPointerCapture(e.pointerId); } catch (_) {}
        }
        if (punteros.size === 2) {
          prevPinchDist = distanciaPinch();
          velX = 0;
          velY = 0;
        }
      });

      visorEl.addEventListener("pointermove", (e) => {
        if (!punteros.has(e.pointerId)) return;
        const prev = punteros.get(e.pointerId);
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (punteros.size === 1) {
          velX = dx * 0.009;
          velY = dy * 0.009;
          aplicarRotacionTrackball(velX, velY);
        } else if (punteros.size === 2) {
          const dist = distanciaPinch();
          if (prevPinchDist > 0) {
            const delta = prevPinchDist - dist;
            targetCamDist = Math.max(2.3, Math.min(9.0, targetCamDist + delta * 0.015));
          }
          prevPinchDist = dist;
        }
      });

      const soltarPuntero = (e) => {
        punteros.delete(e.pointerId);
        if (punteros.size < 2) prevPinchDist = 0;
      };
      visorEl.addEventListener("pointerup", soltarPuntero);
      visorEl.addEventListener("pointercancel", soltarPuntero);

      // Zoom con ruedita del mouse en PC (solo sobre el canvas)
      visorEl.addEventListener("wheel", (e) => {
        e.preventDefault();
        centrando = false;
        targetCamDist = Math.max(2.3, Math.min(9.0, targetCamDist + e.deltaY * 0.0035));
      }, { passive: false });

      // Botón "centrar" para restaurar ángulo y zoom inicial
      const btnCentrar = $("#visor-centrar");
      if (btnCentrar) {
        btnCentrar.addEventListener("click", (e) => {
          e.stopPropagation();
          velX = 0;
          velY = 0;
          targetCamDist = DIST_INICIAL;
          centrando = true;
        });
      }

      // Adaptación responsiva del canvas
      const redimensionar = () => {
        const w = visorEl.clientWidth;
        const h = visorEl.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(redimensionar).observe(visorEl);
      } else {
        window.addEventListener("resize", redimensionar, { passive: true });
      }

      // Bucle de render suave (inercia trackball + auto-rotación sin resetear ángulo + zoom + materiales)
      let curScale = 1;
      function animar() {
        requestAnimationFrame(animar);

        if (centrando) {
          grupo.quaternion.slerp(initialQuat, 0.14);
          if (grupo.quaternion.angleTo(initialQuat) < 0.01) {
            grupo.quaternion.copy(initialQuat);
            centrando = false;
          }
        } else if (punteros.size === 0) {
          if (Math.abs(velX) + Math.abs(velY) > 0.00025) {
            aplicarRotacionTrackball(velX, velY);
            velX *= 0.92;
            velY *= 0.92;
          } else {
            velX = 0;
            velY = 0;
            // Retoma una rotación automática muy suave desde el ángulo actual (sin resetearlo nunca)
            qAuto.setFromAxisAngle(axisWorldY, 0.0032);
            grupo.quaternion.premultiply(qAuto).normalize();
          }
        }

        camDist += (targetCamDist - camDist) * 0.14;
        camera.position.copy(pivot).addScaledVector(baseCamDir, camDist);
        camera.lookAt(pivot);

        curScale += (targetScale - curScale) * 0.12;
        grupo.scale.setScalar(curScale);

        matPieza.color.lerp(targetColor, 0.12);
        matPieza.roughness += (targetRoughness - matPieza.roughness) * 0.12;
        matPieza.metalness += (targetMetalness - matPieza.metalness) * 0.12;
        if (matMulticolor) {
          matMulticolor.roughness = matPieza.roughness;
          matMulticolor.metalness = matPieza.metalness;
        }

        renderer.render(scene, camera);
      }
      animar();
    }

    // Manejo de carga y Drag & Drop de archivos .STL y .3MF
    function procesarArchivo3D(file) {
      if (!file) return;
      const lower = file.name.toLowerCase();
      const ext = lower.endsWith(".3mf") ? "3mf" : (lower.endsWith(".stl") ? "stl" : "");
      if (!ext) {
        mostrarToast("Subí un archivo en formato .STL o .3MF válido.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const conColores = cargarModeloUsuario ? cargarModeloUsuario(reader.result, ext) : false;
          cfg.archivoStl = file.name;
          if (stlNombre) stlNombre.textContent = `✓ ${file.name}`;
          if (stlPrompt) stlPrompt.hidden = true;
          if (stlEstado) stlEstado.hidden = false;
          actualizarEnlacePedido();
          mostrarToast(conColores
            ? `✓ Modelo 3MF cargado con sus colores: ${file.name}`
            : `✓ Modelo cargado: ${file.name}`);
        } catch (_) {
          mostrarToast("No pudimos leer ese archivo 3D. Probá con otro .STL o .3MF.");
        }
      };
      reader.readAsArrayBuffer(file);
    }

    if (dropzone && stlInput) {
      dropzone.addEventListener("click", (e) => {
        if (e.target.closest("#stl-reset")) return;
        stlInput.click();
      });
      dropzone.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.target.closest("#stl-reset")) {
          e.preventDefault();
          stlInput.click();
        }
      });
      stlInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) {
          procesarArchivo3D(e.target.files[0]);
          stlInput.value = "";
        }
      });
    }

    if (stlReset) {
      stlReset.addEventListener("click", (e) => {
        e.stopPropagation();
        if (restaurarModeloDemo) restaurarModeloDemo();
        cfg.archivoStl = "";
        if (stlPrompt) stlPrompt.hidden = false;
        if (stlEstado) stlEstado.hidden = true;
        actualizarEnlacePedido();
      });
    }

    [dropzone, visorWrap].forEach((zona) => {
      if (!zona) return;
      ["dragenter", "dragover"].forEach((ev) => {
        zona.addEventListener(ev, (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (dropzone) dropzone.classList.add("drag-activo");
          if (visorWrap) visorWrap.classList.add("drag-activo");
        });
      });
      ["dragleave", "drop"].forEach((ev) => {
        zona.addEventListener(ev, (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (dropzone) dropzone.classList.remove("drag-activo");
          if (visorWrap) visorWrap.classList.remove("drag-activo");
        });
      });
      zona.addEventListener("drop", (e) => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) procesarArchivo3D(file);
      });
    });

    // Selectores interactivos
    const matCont = $("#cfg-material");
    if (matCont) {
      matCont.addEventListener("click", (e) => {
        const btn = e.target.closest(".cfg-pill");
        if (!btn) return;
        matCont.querySelectorAll(".cfg-pill").forEach((b) => b.classList.remove("activo"));
        btn.classList.add("activo");
        cfg.material = btn.dataset.val;
        const ac = acabados[cfg.material] || acabados.PLA;
        targetRoughness = ac.roughness;
        targetMetalness = ac.metalness;
        actualizarEnlacePedido();
      });
    }

    const colCont = $("#cfg-color");
    if (colCont) {
      colCont.addEventListener("click", (e) => {
        const btn = e.target.closest(".cfg-swatch");
        if (!btn) return;
        colCont.querySelectorAll(".cfg-swatch").forEach((b) => b.classList.remove("activo"));
        btn.classList.add("activo");
        cfg.color = btn.dataset.val;
        cfg.hex = btn.dataset.hex;
        if (colorNombreEl) colorNombreEl.textContent = cfg.color;
        if (targetColor) targetColor.set(cfg.hex);
        if (aplicarColorOverride) aplicarColorOverride();
        actualizarEnlacePedido();
      });
    }

    const tamCont = $("#cfg-tamano");
    if (tamCont) {
      tamCont.addEventListener("click", (e) => {
        const btn = e.target.closest(".cfg-pill");
        if (!btn) return;
        tamCont.querySelectorAll(".cfg-pill").forEach((b) => b.classList.remove("activo"));
        btn.classList.add("activo");
        cfg.tamano = btn.dataset.val;
        cfg.scale = parseFloat(btn.dataset.scale) || 1;
        targetScale = cfg.scale;
        actualizarEnlacePedido();
      });
    }

    actualizarEnlacePedido();
  }

  // =====================================================
  //  CARRITO DE COMPRAS (localStorage + Drawer + Instagram)
  // =====================================================
  const STORAGE_CARRITO = "krea3d_carrito_v1";
  const carritoOverlay = $("#carrito-overlay");
  const carritoDrawer = $("#carrito-drawer");
  const carritoItemsEl = $("#carrito-items");
  const carritoSubtotalEl = $("#carrito-subtotal");
  const carritoFinalizarBtn = $("#carrito-finalizar");
  const carritoVaciarBtn = $("#carrito-vaciar");

  function cargarCarrito() {
    try {
      const raw = localStorage.getItem(STORAGE_CARRITO);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((it) => it && it.nombre && it.cantidad > 0) : [];
    } catch (_) {
      return [];
    }
  }

  let carrito = cargarCarrito();

  function guardarCarrito() {
    try { localStorage.setItem(STORAGE_CARRITO, JSON.stringify(carrito)); } catch (_) {}
  }

  function obtenerProductoPorNombre(nombre) {
    return PRODUCTOS.find((p) => p.nombre === nombre);
  }

  function actualizarBadgesCarrito() {
    const totalUnidades = carrito.reduce((acc, it) => acc + it.cantidad, 0);
    document.querySelectorAll("[data-carrito-count]").forEach((badge) => {
      badge.textContent = String(totalUnidades);
      badge.classList.toggle("vacio", totalUnidades === 0);
    });
  }

  function renderCarrito() {
    actualizarBadgesCarrito();
    if (!carritoItemsEl) return;

    if (carrito.length === 0) {
      carritoItemsEl.innerHTML = `<p class="carrito-vacio">tu carrito está vacío.</p>`;
      if (carritoSubtotalEl) carritoSubtotalEl.textContent = formatoPrecio.format(0);
      if (carritoFinalizarBtn) carritoFinalizarBtn.disabled = true;
      if (carritoVaciarBtn) carritoVaciarBtn.hidden = true;
      return;
    }

    let subtotal = 0;
    carritoItemsEl.innerHTML = carrito.map((it) => {
      const p = obtenerProductoPorNombre(it.nombre);
      const precioUnit = p && p.precio > 0 ? p.precio : (it.precio || 0);
      subtotal += precioUnit * it.cantidad;
      const thumb = p && p.imagen
        ? `<img src="${escapar(p.imagen)}" alt="${escapar(it.nombre)}" />`
        : `<span>krea3d</span>`;
      return `
        <div class="carrito-item" data-cart-nombre="${escapar(it.nombre)}">
          <div class="carrito-thumb">${thumb}</div>
          <div class="carrito-item-info">
            <span class="carrito-item-nombre">${escapar(it.nombre)}</span>
            <span class="carrito-item-precio">${formatoPrecio.format(precioUnit)} c/u</span>
            <div class="carrito-qty">
              <button type="button" data-cart-op="menos" aria-label="Restar uno">−</button>
              <span>${it.cantidad}</span>
              <button type="button" data-cart-op="mas" aria-label="Sumar uno">+</button>
            </div>
          </div>
          <button type="button" class="carrito-del" data-cart-op="borrar" aria-label="Eliminar producto">✕</button>
        </div>`;
    }).join("");

    if (carritoSubtotalEl) carritoSubtotalEl.textContent = formatoPrecio.format(subtotal);
    if (carritoFinalizarBtn) carritoFinalizarBtn.disabled = false;
    if (carritoVaciarBtn) carritoVaciarBtn.hidden = false;
  }

  function abrirCarrito() {
    if (!carritoDrawer || !carritoOverlay) return;
    carritoOverlay.hidden = false;
    carritoDrawer.classList.add("abierto");
    carritoDrawer.setAttribute("aria-hidden", "false");
  }

  function cerrarCarrito() {
    if (!carritoDrawer || !carritoOverlay) return;
    carritoOverlay.hidden = true;
    carritoDrawer.classList.remove("abierto");
    carritoDrawer.setAttribute("aria-hidden", "true");
  }

  function agregarAlCarrito(prodIdx, btnEl) {
    const p = PRODUCTOS[Number(prodIdx)];
    if (!p || !(p.precio > 0)) return;
    const existente = carrito.find((it) => it.nombre === p.nombre);
    if (existente) {
      existente.cantidad += 1;
    } else {
      carrito.push({ nombre: p.nombre, cantidad: 1, precio: p.precio });
    }
    guardarCarrito();
    renderCarrito();
    mostrarToast(`✓ Agregado: ${p.nombre}`);
    if (btnEl) {
      const txtOrig = btnEl.textContent;
      btnEl.textContent = "Agregado ✓";
      btnEl.classList.add("agregado");
      setTimeout(() => {
        btnEl.textContent = txtOrig;
        btnEl.classList.remove("agregado");
      }, 1100);
    }
  }

  document.addEventListener("click", (e) => {
    const btnAdd = e.target.closest("[data-add-prod]");
    if (btnAdd) {
      e.preventDefault();
      e.stopPropagation();
      agregarAlCarrito(btnAdd.dataset.addProd, btnAdd);
      return;
    }
    if (e.target.closest("[data-abrir-carrito]")) {
      abrirCarrito();
      return;
    }
    if (e.target.closest("#carrito-cerrar") || e.target.id === "carrito-overlay") {
      cerrarCarrito();
      return;
    }
    const opBtn = e.target.closest("[data-cart-op]");
    if (opBtn) {
      const itemEl = opBtn.closest("[data-cart-nombre]");
      if (!itemEl) return;
      const nombre = itemEl.dataset.cartNombre;
      const idx = carrito.findIndex((it) => it.nombre === nombre);
      if (idx === -1) return;
      const op = opBtn.dataset.cartOp;
      if (op === "mas") carrito[idx].cantidad += 1;
      else if (op === "menos") {
        carrito[idx].cantidad -= 1;
        if (carrito[idx].cantidad <= 0) carrito.splice(idx, 1);
      } else if (op === "borrar") {
        carrito.splice(idx, 1);
      }
      guardarCarrito();
      renderCarrito();
      return;
    }
  });

  if (carritoVaciarBtn) {
    carritoVaciarBtn.addEventListener("click", () => {
      carrito = [];
      guardarCarrito();
      renderCarrito();
    });
  }

  if (carritoFinalizarBtn) {
    carritoFinalizarBtn.addEventListener("click", () => {
      if (carrito.length === 0) return;
      let total = 0;
      const lineas = carrito.map((it) => {
        const p = obtenerProductoPorNombre(it.nombre);
        const unit = p && p.precio > 0 ? p.precio : (it.precio || 0);
        const sub = unit * it.cantidad;
        total += sub;
        return `- ${it.cantidad}x ${it.nombre} (${formatoPrecio.format(sub)})`;
      });
      const resumen = `Hola Krea! Vengo del catálogo web y quiero hacer este pedido:\n${lineas.join("\n")}\nSubtotal estimado: ${formatoPrecio.format(total)}`;
      const base = NEGOCIO.igDmBase || "https://ig.me/m/krea3d.estudio";
      const urlDestino = `${base}?text=${encodeURIComponent(resumen)}`;

      copiarAlPortapapeles(resumen);
      mostrarToast("¡Pedido copiado! Pegalo en nuestro Instagram para coordinar");
      cerrarCarrito();

      const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (!esMovil) {
        window.open(urlDestino, "_blank", "noopener,noreferrer");
      } else {
        setTimeout(() => { window.location.href = urlDestino; }, 350);
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && carritoDrawer && carritoDrawer.classList.contains("abierto")) {
      cerrarCarrito();
    }
  });

  iniciarIntro3D();
  iniciarConfigurador3D();
  renderCategorias();
  renderProductos();
  renderCombos();
  renderCarrito();
  iniciarReveladoCapas();
})();
