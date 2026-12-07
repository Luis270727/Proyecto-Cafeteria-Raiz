const CLAVE_TEMA = "cafeRaiz_tema";
const CLAVE_FAVORITOS = "cafeRaiz_favoritos";
const CLAVE_CARRITO = "cafeRaiz_carrito";   // CAMBIO (NUEVO)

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

// CAMBIO (NUEVO): quién tiene la sesión abierta. rol puede ser "administrador", "usuario" o null.
let sesion = { rol: null };

function esAdmin() {
  return sesion.rol === "administrador";
}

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

  // CAMBIO (NUEVO): botón para agregar la bebida al carrito
  const btnAgregar = document.createElement("button");
  btnAgregar.className = "btn-agregar";
  btnAgregar.type = "button";
  btnAgregar.dataset.id = bebida.id;
  btnAgregar.textContent = "Agregar";
  btnAgregar.setAttribute("aria-label", "Agregar al carrito: " + bebida.nombre);

  const acciones = document.createElement("div");
  acciones.className = "tarjeta-acciones";
  acciones.append(btnAgregar, boton);

  pie.append(precio, acciones);
  tarjeta.append(titulo, descripcion, pie);

  // CAMBIO (NUEVO): si es administrador, la tarjeta muestra Precio y Eliminar
  if (esAdmin()) {
    const admin = document.createElement("div");
    admin.className = "tarjeta-admin";

    const btnPrecio = document.createElement("button");
    btnPrecio.type = "button";
    btnPrecio.className = "btn-admin";
    btnPrecio.dataset.id = bebida.id;
    btnPrecio.dataset.accion = "precio";
    btnPrecio.textContent = "Ajustar precio";

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn-admin peligro";
    btnEliminar.dataset.id = bebida.id;
    btnEliminar.dataset.accion = "eliminar";
    btnEliminar.textContent = "Eliminar";

    admin.append(btnPrecio, btnEliminar);
    tarjeta.appendChild(admin);
  }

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
    // Cualquier otro error (403, 409, 500, 405...)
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
    // CAMBIO: si es error de red se avisa que no hay conexión; si no, se muestra
    // el mensaje que mandó el servidor (ej. "Ya existe una bebida con ese nombre.")
    console.error("Error al guardar la bebida:", error);
    mensajeForm.textContent = (error instanceof TypeError)
      ? "No pudimos conectar con la API. Inténtalo de nuevo."
      : error.message;
    mensajeForm.hidden = false;
  }
});

// ---------------------------------------------------------------
// CAMBIO (NUEVO): CARRITO DE COMPRAS
// carrito = [{ id, nombre, precio, cantidad }]  (se guarda en localStorage)
// ---------------------------------------------------------------
let carrito = leerJSON(CLAVE_CARRITO, []);

const listaCarrito = document.getElementById("carrito-lista");
const carritoVacio = document.getElementById("carrito-vacio");
const totalCarrito = document.getElementById("carrito-total");
const contadorCarrito = document.getElementById("carrito-contador");
const formPago = document.getElementById("form-pago");
const mensajePago = document.getElementById("mensaje-pago");
const pagoEfectivo = document.getElementById("pago-efectivo");
const pagoTarjeta = document.getElementById("pago-tarjeta");
const montoEfectivo = document.getElementById("monto-efectivo");
const textoCambio = document.getElementById("cambio");

function dinero(numero) {
  return "$" + numero.toFixed(2) + " MXN";
}

function calcularTotal() {
  return carrito.reduce(function (suma, item) {
    return suma + item.precio * item.cantidad;
  }, 0);
}

function agregarAlCarrito(bebida) {
  const existente = carrito.find(function (i) { return i.id === bebida.id; });
  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ id: bebida.id, nombre: bebida.nombre, precio: bebida.precio, cantidad: 1 });
  }
  guardarJSON(CLAVE_CARRITO, carrito);
  mostrarCarrito();
}

function cambiarCantidad(id, cambio) {
  const item = carrito.find(function (i) { return i.id === id; });
  if (!item) return;
  item.cantidad += cambio;
  if (item.cantidad <= 0) {
    carrito = carrito.filter(function (i) { return i.id !== id; });
  }
  guardarJSON(CLAVE_CARRITO, carrito);
  mostrarCarrito();
}

function crearBotonCantidad(texto, etiqueta, id, cambio) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = texto;
  b.setAttribute("aria-label", etiqueta);
  b.dataset.id = id;
  b.dataset.cambio = cambio;
  return b;
}

function mostrarCarrito() {
  listaCarrito.innerHTML = "";

  carrito.forEach(function (item) {
    const li = document.createElement("li");
    li.className = "carrito-item";

    const nombre = document.createElement("span");
    nombre.className = "nombre";
    nombre.textContent = item.nombre + " (" + dinero(item.precio) + ")";

    const cantidad = document.createElement("div");
    cantidad.className = "carrito-cantidad";
    const num = document.createElement("span");
    num.textContent = item.cantidad;
    cantidad.append(
      crearBotonCantidad("−", "Quitar una " + item.nombre, item.id, -1),
      num,
      crearBotonCantidad("+", "Agregar una " + item.nombre, item.id, 1)
    );

    const subtotal = document.createElement("span");
    subtotal.className = "carrito-subtotal";
    subtotal.textContent = dinero(item.precio * item.cantidad);

    li.append(nombre, cantidad, subtotal);
    listaCarrito.appendChild(li);
  });

  totalCarrito.textContent = dinero(calcularTotal());
  carritoVacio.hidden = carrito.length > 0;
  formPago.hidden = carrito.length === 0;

  const piezas = carrito.reduce(function (s, i) { return s + i.cantidad; }, 0);
  contadorCarrito.textContent = piezas;

  actualizarCambio();
}

// Botón "Agregar" de las tarjetas (delegación de eventos)
contenedorTarjetas.addEventListener("click", function (evento) {
  const boton = evento.target.closest(".btn-agregar");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const bebida = bebidas.find(function (b) { return b.id === id; });
  if (!bebida) return;

  agregarAlCarrito(bebida);
  Swal.fire({
    toast: true, position: "top-end", icon: "success",
    title: bebida.nombre + " agregada al carrito",
    showConfirmButton: false, timer: 1500
  });
});

// Botones + / − dentro del carrito
listaCarrito.addEventListener("click", function (evento) {
  const boton = evento.target.closest("button[data-cambio]");
  if (!boton) return;
  cambiarCantidad(Number(boton.dataset.id), Number(boton.dataset.cambio));
});

// Vaciar carrito
document.getElementById("btn-vaciar").addEventListener("click", async function () {
  if (carrito.length === 0) return;
  const r = await Swal.fire({
    title: "¿Vaciar el carrito?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí, vaciar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#704104"
  });
  if (!r.isConfirmed) return;
  carrito = [];
  guardarJSON(CLAVE_CARRITO, carrito);
  mostrarCarrito();
});

// ---------- Método de pago ----------
function metodoElegido() {
  return formPago.querySelector('input[name="metodo"]:checked').value;
}

function actualizarMetodo() {
  const efectivo = metodoElegido() === "efectivo";
  pagoEfectivo.hidden = !efectivo;
  pagoTarjeta.hidden = efectivo;
  mensajePago.hidden = true;
}

function actualizarCambio() {
  const total = calcularTotal();
  const monto = Number(montoEfectivo.value);
  if (!montoEfectivo.value || total === 0) {
    textoCambio.hidden = true;
    return;
  }
  textoCambio.hidden = false;
  textoCambio.textContent = monto >= total
    ? "Tu cambio: " + dinero(monto - total)
    : "Te faltan " + dinero(total - monto);
}

formPago.querySelectorAll('input[name="metodo"]').forEach(function (r) {
  r.addEventListener("change", actualizarMetodo);
});
montoEfectivo.addEventListener("input", actualizarCambio);

// Da formato al número de tarjeta (grupos de 4) y al vencimiento (MM/AA)
document.getElementById("tarjeta-numero").addEventListener("input", function (e) {
  const digitos = e.target.value.replace(/\D/g, "").slice(0, 16);
  e.target.value = digitos.replace(/(.{4})/g, "$1 ").trim();
});
document.getElementById("tarjeta-vence").addEventListener("input", function (e) {
  let d = e.target.value.replace(/\D/g, "").slice(0, 4);
  if (d.length > 2) d = d.slice(0, 2) + "/" + d.slice(2);
  e.target.value = d;
});

function mostrarErrorPago(texto) {
  mensajePago.textContent = texto;
  mensajePago.hidden = false;
}

// Devuelve un texto de error, o "" si todo está bien
function validarTarjeta() {
  const nombre = document.getElementById("tarjeta-nombre").value.trim();
  const numero = document.getElementById("tarjeta-numero").value.replace(/\s/g, "");
  const vence = document.getElementById("tarjeta-vence").value;
  const cvv = document.getElementById("tarjeta-cvv").value;

  if (nombre.length < 3) return "Escribe el nombre que aparece en la tarjeta.";
  if (!/^\d{16}$/.test(numero)) return "El número de tarjeta debe tener 16 dígitos.";

  const m = /^(\d{2})\/(\d{2})$/.exec(vence);
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return "El vencimiento debe tener formato MM/AA.";
  const finMes = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59, 59);
  if (finMes < new Date()) return "La tarjeta está vencida.";

  if (!/^\d{3,4}$/.test(cvv)) return "El CVV debe tener 3 o 4 dígitos.";
  return "";
}

formPago.addEventListener("submit", function (evento) {
  evento.preventDefault();
  mensajePago.hidden = true;

  if (carrito.length === 0) {
    mostrarErrorPago("Tu carrito está vacío.");
    return;
  }

  const total = calcularTotal();
  const metodo = metodoElegido();
  let detalle = "";

  if (metodo === "efectivo") {
    const monto = Number(montoEfectivo.value);
    if (!montoEfectivo.value || monto < total) {
      mostrarErrorPago("El monto en efectivo debe cubrir el total (" + dinero(total) + ").");
      return;
    }
    detalle = "Pago en efectivo. Cambio: " + dinero(monto - total);
  } else {
    const error = validarTarjeta();
    if (error) {
      mostrarErrorPago(error);
      return;
    }
    const ultimos = document.getElementById("tarjeta-numero").value.replace(/\s/g, "").slice(-4);
    detalle = "Pago con tarjeta terminación " + ultimos;
  }

  // Pago aceptado: se muestra el resumen y se vacía el carrito
  Swal.fire({
    title: "¡Gracias por tu compra!",
    html: "Total: <strong>" + dinero(total) + "</strong><br>" + detalle,
    icon: "success",
    confirmButtonColor: "#704104"
  });

  carrito = [];
  guardarJSON(CLAVE_CARRITO, carrito);
  formPago.reset();
  actualizarMetodo();
  mostrarCarrito();
});

mostrarCarrito();
actualizarMetodo();

// ---------------------------------------------------------------
// CAMBIO (NUEVO): SESIÓN Y ACCIONES DE ADMINISTRADOR
// ---------------------------------------------------------------
const URL_SESION = "../api/sesion.php";
const URL_LOGIN = "../api/login.php";
const URL_LOGOUT = "../api/logout.php";
const btnSesion = document.getElementById("btn-sesion");

// Función auxiliar: llama a la API y devuelve { ok, estado, datos } sin lanzar errores
async function llamarAPI(url, metodo, cuerpo) {
  try {
    const respuesta = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    const datos = await respuesta.json();
    return { ok: respuesta.ok, estado: respuesta.status, datos: datos };
  } catch (error) {
    return { ok: false, estado: 0, datos: { error: "No hay conexión con la API." } };
  }
}

function avisar(texto) {
  Swal.fire({
    toast: true, position: "top-end", icon: "success",
    title: texto, showConfirmButton: false, timer: 1800
  });
}

// Cambia el botón de sesión, muestra u oculta el formulario de agregar y redibuja las tarjetas
function actualizarSesionUI() {
  btnSesion.textContent = sesion.rol ? "Cerrar sesión (" + sesion.nombre + ")" : "Iniciar sesión";
  formBebida.hidden = !esAdmin();
  mostrarTarjetas();
}

async function iniciarSesion() {
  const resultado = await Swal.fire({
    title: "Iniciar sesión",
    html:
      '<input id="login-correo" type="email" class="swal2-input" placeholder="Correo">' +
      '<input id="login-password" type="password" class="swal2-input" placeholder="Contraseña">',
    footer: '<a href="Formulario.html">¿No tienes cuenta? Regístrate</a>',
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Entrar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#704104",
    preConfirm: async function () {
      const correo = document.getElementById("login-correo").value.trim();
      const password = document.getElementById("login-password").value;
      if (!correo || !password) {
        Swal.showValidationMessage("Escribe tu correo y contraseña.");
        return false;
      }
      const r = await llamarAPI(URL_LOGIN, "POST", { correo: correo, password: password });
      if (!r.ok) {
        Swal.showValidationMessage(r.datos.error || "No se pudo iniciar sesión.");
        return false;
      }
      return r.datos;           // { nombre, rol }
    }
  });

  if (!resultado.isConfirmed) return;
  sesion = resultado.value;
  actualizarSesionUI();
  avisar("Bienvenido, " + sesion.nombre);
}

btnSesion.addEventListener("click", async function () {
  if (sesion.rol) {
    await llamarAPI(URL_LOGOUT, "POST");
    sesion = { rol: null };
    actualizarSesionUI();
    avisar("Sesión cerrada");
  } else {
    iniciarSesion();
  }
});

// Botones "Ajustar precio" y "Eliminar" (delegación de eventos)
contenedorTarjetas.addEventListener("click", async function (evento) {
  const boton = evento.target.closest(".btn-admin");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const bebida = bebidas.find(function (b) { return b.id === id; });
  if (!bebida) return;

  if (boton.dataset.accion === "precio") {
    const r = await Swal.fire({
      title: "Ajustar precio",
      text: bebida.nombre,
      input: "number",
      inputValue: bebida.precio,
      inputAttributes: { min: 1, step: "any" },
      showCancelButton: true,
      confirmButtonText: "Guardar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#704104",
      inputValidator: function (valor) {
        if (!valor || Number(valor) <= 0) return "Escribe un precio mayor que 0.";
      }
    });
    if (!r.isConfirmed) return;

    const respuesta = await llamarAPI(URL_BEBIDAS + "?id=" + id, "PATCH", { precio: Number(r.value) });
    if (!respuesta.ok) {
      Swal.fire("No se pudo cambiar", respuesta.datos.error || "Error " + respuesta.estado, "error");
      return;
    }

    // Actualiza la lista local y el precio de esa bebida si estaba en el carrito
    bebidas = bebidas.map(function (b) { return b.id === id ? respuesta.datos : b; });
    carrito.forEach(function (i) { if (i.id === id) i.precio = respuesta.datos.precio; });
    guardarJSON(CLAVE_CARRITO, carrito);
    mostrarTarjetas();
    mostrarCarrito();
    avisar("Precio de " + bebida.nombre + " actualizado");
  }

  if (boton.dataset.accion === "eliminar") {
    const r = await Swal.fire({
      title: "¿Eliminar esta bebida?",
      text: bebida.nombre,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#b3412f"
    });
    if (!r.isConfirmed) return;

    const respuesta = await llamarAPI(URL_BEBIDAS + "?id=" + id, "DELETE");
    if (!respuesta.ok) {
      Swal.fire("No se pudo eliminar", respuesta.datos.error || "Error " + respuesta.estado, "error");
      return;
    }

    // La quitamos de la lista, de favoritos y del carrito
    bebidas = bebidas.filter(function (b) { return b.id !== id; });
    favoritos = favoritos.filter(function (f) { return f !== id; });
    carrito = carrito.filter(function (i) { return i.id !== id; });
    guardarJSON(CLAVE_FAVORITOS, favoritos);
    guardarJSON(CLAVE_CARRITO, carrito);
    mostrarTarjetas();
    mostrarFavoritos();
    mostrarCarrito();
    avisar(bebida.nombre + " eliminada");
  }
});

// Al cargar la página, revisa si ya había una sesión abierta
async function cargarSesion() {
  const r = await llamarAPI(URL_SESION, "GET");
  if (r.ok && r.datos.rol) sesion = r.datos;
  actualizarSesionUI();
}

cargarSesion();

cargarMenu();