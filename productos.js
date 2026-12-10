// =====================================================
//  CATÁLOGO DE PRODUCTOS — editá este archivo
// =====================================================
// Para cada producto:
//  - nombre:      nombre visible
//  - categoria:   debe ser una de las CATEGORIAS (abajo)
//  - precio:      número, sin puntos ni signo $  (0 = "consultar")
//  - material:    PLA, PETG, Resina, etc.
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
  link: "https://taplink.cc/krea3d.estudio",
};

const CATEGORIAS = [
  "maquetas",
  "elementos arquitectónicos",
  "decoración y diseño",
  "funcionales y accesorios",
  "prototipos a medida",
];

const PRODUCTOS = [
  { nombre: "Maqueta de volumen", categoria: "maquetas", precio: 35000, material: "PLA blanco", medidas: "Escala 1:200 / 1:500", descripcion: "Volumetría para representación de proyectos y entregas. Precio desde.", imagen: "", destacado: true },
  { nombre: "Maqueta de vivienda detallada", categoria: "maquetas", precio: 85000, material: "PLA / Resina", medidas: "Escala 1:100", descripcion: "Maqueta con aberturas, escaleras y detalles de fachada. Precio desde.", imagen: "", destacado: true },
  { nombre: "Árboles y equipamiento para maqueta", categoria: "maquetas", precio: 6000, material: "PLA", medidas: "Pack x10", descripcion: "Vegetación, mobiliario y figuras humanas a escala.", imagen: "", destacado: false },
  { nombre: "Celosía modular", categoria: "elementos arquitectónicos", precio: 4500, material: "PETG", medidas: "15 x 15 cm por módulo", descripcion: "Módulo para armar separadores y celosías decorativas. Precio por unidad.", imagen: "", destacado: false },
  { nombre: "Moldura a medida", categoria: "elementos arquitectónicos", precio: 0, material: "PETG", medidas: "Según proyecto", descripcion: "Reproducción de molduras, ornamentos y piezas de restauración.", imagen: "", destacado: false },
  { nombre: "Maceta geométrica", categoria: "decoración y diseño", precio: 8500, material: "PLA", medidas: "12 x 12 x 11 cm", descripcion: "Maceta low-poly con plato de drenaje.", imagen: "", destacado: true },
  { nombre: "Lámpara paramétrica", categoria: "decoración y diseño", precio: 28000, material: "PLA", medidas: "Ø 18 x 25 cm", descripcion: "Pantalla de diseño paramétrico con luz LED cálida.", imagen: "", destacado: false },
  { nombre: "Jarrón espiral", categoria: "decoración y diseño", precio: 11000, material: "PLA", medidas: "10 x 10 x 22 cm", descripcion: "Jarrón decorativo con superficie torsionada.", imagen: "", destacado: false },
  { nombre: "Organizador de escritorio", categoria: "funcionales y accesorios", precio: 13000, material: "PETG", medidas: "20 x 10 x 9 cm", descripcion: "Compartimentos para lápices, escalímetro y accesorios.", imagen: "", destacado: false },
  { nombre: "Soporte para celular", categoria: "funcionales y accesorios", precio: 6500, material: "PLA", medidas: "8 x 10 cm", descripcion: "Soporte estable con ángulo de lectura cómodo.", imagen: "", destacado: false },
  { nombre: "Prototipo de producto", categoria: "prototipos a medida", precio: 0, material: "PLA / PETG / Resina", medidas: "Según diseño", descripcion: "Desarrollo de piezas a medida, de una unidad a series cortas.", imagen: "", destacado: true },
  { nombre: "Repuesto a medida", categoria: "prototipos a medida", precio: 5000, material: "PETG", medidas: "Según pieza", descripcion: "Reproducción de piezas rotas o discontinuadas. Precio desde.", imagen: "", destacado: false },
];
