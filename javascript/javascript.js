const CLAVE_TEMA = "cafeRaiz_tema";
const CLAVE_FAVORITOS = "cafeRaiz_favoritos";

function leerJSON(clave, valorPorDefecto) {
  try {
    const guardado = localStorage.getItem(clave);
    return guardado ? JSON.parse(guardado) : valorPorDefecto;
  } catch (error) {
    return valorPorDefecto;
  }
}

function guardarJSON(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (error) {
    console.warn("No se pudo guardar en localStorage:", error);
  }
}

const btnMenu = document.getElementById("btn-menu");
const menuPrincipal = document.getElementById("menu-principal");

btnMenu.addEventListener("click", function () {
  const abierto = menuPrincipal.classList.toggle("abierto");
  btnMenu.setAttribute("aria-expanded", abierto);
  btnMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
});

const btnTema = document.getElementById("btn-tema");

function aplicarTema(tema) {
  const oscuro = tema === "oscuro";
  document.body.classList.toggle("oscuro", oscuro);
  btnTema.textContent = oscuro ? "☀️" : "🌙";
  btnTema.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
}

aplicarTema(leerJSON(CLAVE_TEMA, "claro"));

btnTema.addEventListener("click", function () {
  const nuevoTema = document.body.classList.contains("oscuro") ? "claro" : "oscuro";
  aplicarTema(nuevoTema);
  guardarJSON(CLAVE_TEMA, nuevoTema);
});

// CAMBIO: antes se leía un archivo estático (../data/bebidas.json).
// Ahora los datos vienen de la API en PHP (GET devuelve la lista, POST agrega una).
const URL_BEBIDAS = "../api/bebidas.php";

// CAMBIO: menú de RESPALDO. Si la API en PHP no responde, se muestran estas
// bebidas para que el menú nunca quede vacío (los mismos datos de bebidas.json).
const BEBIDAS_RESPALDO = [
  { id: 1, nombre: "Capuchino", descripcion: "Espresso, leche vaporizada y espuma cremosa.", precio: 55 },
  { id: 2, nombre: "Latte", descripcion: "Suave y con mucha leche, ideal para empezar el día.", precio: 58 },
  { id: 3, nombre: "Té", descripcion: "Infusión caliente, a tu elección.", precio: 40 },
  { id: 4, nombre: "Expreso", descripcion: "Corto, intenso y sin rodeos.", precio: 38 },
  { id: 5, nombre: "Latte de caramelo", descripcion: "Latte con caramelo casero.", precio: 65 },
  { id: 6, nombre: "Americano", descripcion: "Espresso alargado con agua caliente.", precio: 42 },
  { id: 7, nombre: "Flat white", descripcion: "Doble espresso con leche texturizada y fina.", precio: 62 }
];

const contenedorTarjetas = document.getElementById("menu-tarjetas");
const estadoCarga = document.getElementById("estado-carga");
const estadoError = document.getElementById("estado-error");
const textoError = document.getElementById("texto-error");
const btnReintentar = document.getElementById("btn-reintentar");
const buscador = document.getElementById("buscador");
const sinResultados = document.getElementById("sin-resultados");
const listaFavoritos = document.getElementById("lista-favoritos");
const sinFavoritos = document.getElementById("sin-favoritos");

let bebidas = [];                                  
let favoritos = leerJSON(CLAVE_FAVORITOS, []);      

async function cargarMenu() {
  estadoError.hidden = true;
  estadoCarga.hidden = false;
  contenedorTarjetas.innerHTML = "";

  try {
    const respuesta = await fetch(URL_BEBIDAS);

    // fetch NO lanza error con un 404 o 500: hay que revisarlo
    if (!respuesta.ok) {
      throw new Error("El servidor respondió con el código " + respuesta.status);
    }

    bebidas = await respuesta.json();
    mostrarTarjetas();
    mostrarFavoritos();
  } catch (error) {
    console.error("Error al cargar el menú:", error);
    // CAMBIO: en vez de dejar el menú vacío, mostramos las bebidas de respaldo
    // (y con ellas siguen funcionando la búsqueda y los favoritos).
    bebidas = BEBIDAS_RESPALDO;
    mostrarTarjetas();
    mostrarFavoritos();
    textoError.textContent =
      "No pudimos conectar con la API en PHP, así que se muestra el menú guardado. " +
      "Agregar bebidas no funcionará hasta que la API responda (revisa php -S localhost:8000).";
    estadoError.hidden = false;
  } finally {
    estadoCarga.hidden = true;   
  }
}

btnReintentar.addEventListener("click", cargarMenu);
function crearTarjeta(bebida) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";
  tarjeta.dataset.nombre = bebida.nombre.toLowerCase();

  const titulo = document.createElement("h3");
  titulo.textContent = bebida.nombre;

  const descripcion = document.createElement("p");
  descripcion.textContent = bebida.descripcion;

  const pie = document.createElement("div");
  pie.className = "tarjeta-pie";

  const precio = document.createElement("span");
  precio.className = "precio";
  precio.textContent = "$" + bebida.precio + " MXN";

  const boton = document.createElement("button");
  boton.className = "btn-fav";
  boton.type = "button";
  boton.dataset.id = bebida.id;
  actualizarBotonFavorito(boton, favoritos.includes(bebida.id), bebida.nombre);

  pie.append(precio, boton);
  tarjeta.append(titulo, descripcion, pie);
  return tarjeta;
}

function actualizarBotonFavorito(boton, esFavorito, nombre) {
  boton.textContent = esFavorito ? "♥" : "♡";
  boton.setAttribute("aria-pressed", esFavorito);
  boton.setAttribute(
    "aria-label",
    (esFavorito ? "Quitar de favoritos: " : "Agregar a favoritos: ") + nombre
  );
}

function mostrarTarjetas() {
  contenedorTarjetas.innerHTML = "";
  bebidas.forEach(function (bebida) {
    contenedorTarjetas.appendChild(crearTarjeta(bebida));
  });
  filtrarMenu();
}

function mostrarFavoritos() {
  listaFavoritos.innerHTML = "";
  const elegidas = bebidas.filter(function (b) {
    return favoritos.includes(b.id);
  });

  elegidas.forEach(function (b) {
    const item = document.createElement("li");
    item.textContent = b.nombre;
    listaFavoritos.appendChild(item);
  });

  sinFavoritos.hidden = elegidas.length > 0;
}

function filtrarMenu() {
  const texto = buscador.value.trim().toLowerCase();
  let visibles = 0;

  contenedorTarjetas.querySelectorAll(".tarjeta").forEach(function (tarjeta) {
    const coincide = tarjeta.dataset.nombre.includes(texto);
    tarjeta.hidden = !coincide;
    if (coincide) visibles++;
  });

  sinResultados.hidden = visibles > 0 || bebidas.length === 0;
}

buscador.addEventListener("input", filtrarMenu);

contenedorTarjetas.addEventListener("click", async function (evento) {
  const boton = evento.target.closest(".btn-fav");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const bebida = bebidas.find(function (b) { return b.id === id; });

  if (favoritos.includes(id)) {
    // SweetAlert2: confirmación antes de quitar
    const resultado = await Swal.fire({
      title: "¿Quitar de favoritos?",
      text: bebida.nombre,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, quitar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#704104"
    });
    if (!resultado.isConfirmed) return;

    favoritos = favoritos.filter(function (f) { return f !== id; });
  } else {
    favoritos.push(id);
    
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: bebida.nombre + " agregado a favoritos",
      showConfirmButton: false,
      timer: 1800
    });
  }

  guardarJSON(CLAVE_FAVORITOS, favoritos);
  actualizarBotonFavorito(boton, favoritos.includes(id), bebida.nombre);
  mostrarFavoritos();
});

// ---------------------------------------------------------------
// CAMBIO (NUEVO): enviar el formulario con POST a la API
// ---------------------------------------------------------------
const formBebida = document.getElementById("form-bebida");
const mensajeForm = document.getElementById("mensaje-form");

formBebida.addEventListener("submit", async function (evento) {
  evento.preventDefault();          // no recargar la página
  mensajeForm.hidden = true;

  // Armamos el JSON que espera la API. El id NO se manda: lo asigna el servidor.
  const datos = {
    nombre: document.getElementById("nueva-nombre").value,
    descripcion: document.getElementById("nueva-descripcion").value,
    precio: Number(document.getElementById("nueva-precio").value)
  };

  try {
    const respuesta = await fetch(URL_BEBIDAS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });
    const resultado = await respuesta.json();

    // 422 = datos inválidos: mostramos los mensajes que mandó el servidor
    if (respuesta.status === 422) {
      const detalles = resultado.detalles ? Object.values(resultado.detalles) : [resultado.error];
      mensajeForm.textContent = detalles.join(" ");
      mensajeForm.hidden = false;
      return;
    }
    // Cualquier otro error (500, 405...)
    if (!respuesta.ok) {
      throw new Error(resultado.error || "Error " + respuesta.status);
    }

    // 201 = creada: la agregamos a la lista local y redibujamos SIN recargar la página
    bebidas.push(resultado);
    mostrarTarjetas();
    formBebida.reset();
    Swal.fire({
      toast: true, position: "top-end", icon: "success",
      title: resultado.nombre + " agregada al menú",
      showConfirmButton: false, timer: 1800
    });
  } catch (error) {
    // La API no respondió (servidor apagado, sin red, etc.)
    console.error("Error al guardar la bebida:", error);
    mensajeForm.textContent = "No pudimos guardar la bebida. Inténtalo de nuevo.";
    mensajeForm.hidden = false;
  }
});

cargarMenu();