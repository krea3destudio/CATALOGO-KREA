// =====================================================
//  CATÁLOGO DE PRODUCTOS — editá este archivo
// =====================================================
// Para cada producto:
//  - nombre:      nombre visible
//  - categoria:   debe ser una de las CATEGORIAS (abajo)
//  - precio:      número, sin puntos ni signo $  (0 = "consultar")
//  - material:    PLA, PETG, etc.
//  - medidas:     texto libre
//  - descripcion: texto libre
//  - imagen:      ruta a una foto (ej: "img/maqueta.jpg"). Si la dejás
//                 vacía ("") se muestra un recuadro con el color de la marca.
//  - destacado:   true para mostrar la etiqueta "destacado"
// =====================================================

const NEGOCIO = {
  nombre: "krea3d.estudio",
  slogan: "ideas que toman forma.",
  subtitulo: "impresión 3d · diseño, arquitectura y más · CABA",
  moneda: "ARS",
  instagram: "@krea3d.estudio",
  instagramUrl: "https://www.instagram.com/krea3d.estudio/",
  email: "krea3d.estudio@gmail.com",
  igDmBase: "https://ig.me/m/krea3d.estudio",
  link: "https://ig.me/m/krea3d.estudio?text=Hola!%20Quiero%20consultar%20por%20un%20presupuesto%20para%20un%20proyecto%20o%20impresi%C3%B3n%203D",
};

const CATEGORIAS = [
  "especial navidad",
  "maquetas",
  "elementos arquitectónicos",
  "decoración y diseño",
  "funcionales y accesorios",
  "prototipos a medida",
];

const PRODUCTOS = [
  { nombre: "Snoopy Navideño", categoria: "especial navidad", precio: 12000, material: "PLA", medidas: "11 cm de alto aprox.", descripcion: "Figura decorativa de Snoopy con gorro navideño y bufanda roja, impresa en 3D en PLA multicolor. Ideal para decorar o regalar en estas fiestas.", imagen: "img/snoopy-navideno.jpg", destacado: true },
  { nombre: "Grinch Navideño", categoria: "especial navidad", precio: 4200, material: "PLA", medidas: "Estándar", descripcion: "Figura decorativa del Grinch sentado con brazos cruzados, impresa en 3D en PLA con textura detallada. Ideal para sumar un toque divertido a la decoración navideña o regalar.", imagen: "img/grinch-navideno.jpg", fondoClaro: true, destacado: true },
  { nombre: "Gnomo Navideño", categoria: "especial navidad", precio: 700, material: "PLA", medidas: "Estándar", descripcion: "Figura minimalista de gnomo navideño impresa en 3D en PLA color crema mate. Diseño limpio y cálido ideal para decorar mesas, repisas o armar centros de mesa.", imagen: "img/gnomo-navideno.jpg", destacado: true },
  { nombre: "Árbol Navideño Espiral", categoria: "especial navidad", precio: 5900, material: "PLA", medidas: "Estándar", descripcion: "Árbol de Navidad geométrico verde con textura acanalada en espiral, base plegada y estrella blanca en la punta. Impreso en 3D en PLA de alta definición.", imagen: "img/arbol-navideno-nuevo.jpg", fondoClaro: true, destacado: true },
  { nombre: "Medalla para campamento personalizada", categoria: "prototipos a medida", precio: 1000, material: "PLA", medidas: "A pedido", descripcion: "Medalla personalizada impresa en 3D en PLA, ideal para campamentos, grupos, colegios y eventos. Se adapta con nombre, logo o diseño a pedido.", imagen: "img/medalla-campamento.jpg", destacado: true },
  { nombre: "Soporte para auricular en escritorio", categoria: "funcionales y accesorios", precio: 4500, material: "PLA", medidas: "Estándar", descripcion: "Soporte de escritorio para auriculares impreso en 3D en PLA. Diseño práctico y resistente para mantener tu espacio ordenado y cuidar tus auriculares.", imagen: "img/soporte-auricular-escritorio.jpg", fondoClaro: true, destacado: true },
  { nombre: "Soporte para Joystick PS5", categoria: "funcionales y accesorios", precio: 7300, material: "PLA", medidas: "A medida PS5", descripcion: "Base soporte diseñada a medida para joystick de PS5, impresa en 3D en PLA. Firme, estable y con calce preciso para exhibir y apoyar tu control.", imagen: "img/soporte-joystick-ps5.jpg", fondoClaro: true, destacado: true },
  { nombre: "Maqueta de volumen", categoria: "maquetas", precio: 0, material: "PLA blanco", medidas: "Escala 1:200 / 1:500", descripcion: "Volumetría para representación de proyectos y entregas.", imagen: "", destacado: true },
  { nombre: "Maqueta de vivienda detallada", categoria: "maquetas", precio: 0, material: "PLA / PETG", medidas: "Escala 1:100", descripcion: "Maqueta con aberturas, escaleras y detalles de fachada.", imagen: "", destacado: true },
  { nombre: "Árboles y equipamiento para maqueta", categoria: "maquetas", precio: 0, material: "PLA", medidas: "Pack x10", descripcion: "Vegetación, mobiliario y figuras humanas a escala.", imagen: "", destacado: false },
  { nombre: "Celosía modular", categoria: "elementos arquitectónicos", precio: 4500, material: "PETG", medidas: "15 x 15 cm por módulo", descripcion: "Módulo para armar separadores y celosías decorativas. Precio por unidad.", imagen: "", destacado: false },
  { nombre: "Moldura a medida", categoria: "elementos arquitectónicos", precio: 0, material: "PETG", medidas: "Según proyecto", descripcion: "Reproducción de molduras, ornamentos y piezas de restauración.", imagen: "", destacado: false },
  { nombre: "Maceta geométrica", categoria: "decoración y diseño", precio: 8500, material: "PLA", medidas: "12 x 12 x 11 cm", descripcion: "Maceta low-poly con plato de drenaje.", imagen: "", destacado: true },
  { nombre: "Lámpara paramétrica", categoria: "decoración y diseño", precio: 28000, material: "PLA", medidas: "Ø 18 x 25 cm", descripcion: "Pantalla de diseño paramétrico con luz LED cálida.", imagen: "", destacado: false },
  { nombre: "Jarrón espiral", categoria: "decoración y diseño", precio: 11000, material: "PLA", medidas: "10 x 10 x 22 cm", descripcion: "Jarrón decorativo con superficie torsionada.", imagen: "", destacado: false },
  { nombre: "Organizador de escritorio", categoria: "funcionales y accesorios", precio: 13000, material: "PETG", medidas: "20 x 10 x 9 cm", descripcion: "Compartimentos para lápices, escalímetro y accesorios.", imagen: "", destacado: false },
  { nombre: "Soporte para celular", categoria: "funcionales y accesorios", precio: 6500, material: "PLA", medidas: "8 x 10 cm", descripcion: "Soporte estable con ángulo de lectura cómodo.", imagen: "", destacado: false },
  { nombre: "Prototipo de producto", categoria: "prototipos a medida", precio: 0, material: "PLA / PETG", medidas: "Según diseño", descripcion: "Desarrollo de piezas a medida, de una unidad a series cortas.", imagen: "", destacado: true },
  { nombre: "Repuesto a medida", categoria: "prototipos a medida", precio: 0, material: "PETG", medidas: "Según pieza", descripcion: "Reproducción de piezas rotas o discontinuadas.", imagen: "", destacado: false },
];

// =====================================================
//  COMBOS & PROMOS — editá o agregá packs acá
// =====================================================
const COMBOS = [
  {
    nombre: "Set Básico de Maquetación",
    etiqueta: "PACK X3",
    incluye: [
      "10 árboles a escala 1:100",
      "6 figuras humanas minimalistas",
      "Set de mobiliario básico",
    ],
    precio: 14500,
    precioAnterior: 17500,
    imagen: "",
  },
  {
    nombre: "Combo Escritorio",
    etiqueta: "AHORRO 15%",
    incluye: [
      "Organizador de escritorio (PETG)",
      "Soporte para celular regulable",
      "Bandeja porta clips y tarjetas",
    ],
    precio: 19500,
    precioAnterior: 23000,
    imagen: "",
  },
  {
    nombre: "Dúo Decoración",
    etiqueta: "SET X2",
    incluye: [
      "Maceta geométrica con plato",
      "Jarrón espiral 22 cm",
      "Elección de color mate o crema",
    ],
    precio: 16500,
    precioAnterior: 19500,
    imagen: "",
  },
];
