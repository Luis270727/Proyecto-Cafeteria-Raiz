const formulario = document.getElementById("formulario");
const mensaje = document.getElementById("mensaje");
const URL_REGISTRO = "../api/registro.php";

// Muestra un mensaje: rojo si es error, verde si salió bien
function mostrarMensaje(texto, exito) {
  mensaje.textContent = texto;
  mensaje.style.color = exito ? "#2e7d32" : "#b3412f";
}

formulario.addEventListener("submit", async function (event) {

  event.preventDefault();

  // Obtener los datos
  let usuario = document.getElementById("usuario").value.trim();
  let password = document.getElementById("password").value;
  let correo = document.getElementById("correo").value.trim();
  let telefono = document.getElementById("telefono").value.trim();
  let ciudad = document.getElementById("ciudad").value.trim();
  let acepto = document.getElementById("acepto").checked;

  // Validar usuario
  if (usuario.length < 3) {
    mostrarMensaje("El usuario debe tener mínimo 3 caracteres.", false);
    return;
  }

  // Validar contraseña
  if (password.length < 8) {
    mostrarMensaje("La contraseña debe tener mínimo 8 caracteres.", false);
    return;
  }

  // Validar correo
  let regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!regexCorreo.test(correo)) {
    mostrarMensaje("Ingresa un correo electrónico válido.", false);
    return;
  }

  // Validar teléfono
  let regexTelefono = /^[0-9]{10}$/;

  if (!regexTelefono.test(telefono)) {
    mostrarMensaje("El teléfono debe contener exactamente 10 dígitos.", false);
    return;
  }

  // Validar ciudad
  if (ciudad === "") {
    mostrarMensaje("Selecciona tu ciudad de origen.", false);
    return;
  }

  // Validar términos
  if (!acepto) {
    mostrarMensaje("Debes aceptar los términos del servicio.", false);
    return;
  }

  // Se envían los datos a la API para guardarlos en MySQL
  const boton = formulario.querySelector("button[type='submit']");
  boton.disabled = true;                       // evita doble clic mientras se envía
  mostrarMensaje("Creando tu cuenta…", true);

  try {
    const respuesta = await fetch(URL_REGISTRO, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuario, correo, password, telefono, ciudad })
    });
    const resultado = await respuesta.json();

    if (respuesta.status === 422) {            // el servidor rechazó algún dato
      const detalles = resultado.detalles ? Object.values(resultado.detalles) : [resultado.error];
      mostrarMensaje(detalles.join(" "), false);
      return;
    }
    if (!respuesta.ok) {                       // 409 correo repetido, 500, etc.
      mostrarMensaje(resultado.error || "No se pudo crear la cuenta.", false);
      return;
    }

    // 201 = cuenta creada
    mostrarMensaje("¡Registro exitoso! Bienvenido " + usuario + ". Te llevamos al inicio…", true);
    formulario.reset();
    setTimeout(function () { window.location.href = "index.html"; }, 2000);

  } catch (error) {
    console.error("Error al registrar:", error);
    mostrarMensaje("No pudimos conectar con el servidor. Inténtalo de nuevo.", false);
  } finally {
    boton.disabled = false;
  }
});