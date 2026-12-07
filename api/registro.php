<?php
// Crea una cuenta nueva (siempre con rol "usuario")
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Allow: POST');
  responder_json(['error' => 'Método no permitido.'], 405);
}

$d        = leer_json_entrada();
$usuario  = trim((string)($d['usuario']  ?? ''));
$correo   = trim((string)($d['correo']   ?? ''));
$password = (string)($d['password']      ?? '');
$telefono = trim((string)($d['telefono'] ?? ''));
$ciudad   = trim((string)($d['ciudad']   ?? ''));

// El servidor valida OTRA VEZ aunque el JavaScript ya lo hizo,
// porque cualquiera puede saltarse el JavaScript y llamar a la API directo.
$e = [];
if (mb_strlen($usuario) < 3 || mb_strlen($usuario) > 60) {
  $e['usuario'] = 'El usuario debe tener entre 3 y 60 caracteres.';
}
if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || mb_strlen($correo) > 120) {
  $e['correo'] = 'Ingresa un correo electrónico válido.';
}
if (strlen($password) < 8 || strlen($password) > 72) {   // bcrypt solo usa 72 bytes
  $e['password'] = 'La contraseña debe tener entre 8 y 72 caracteres.';
}
if (!preg_match('/^[0-9]{10}$/', $telefono)) {
  $e['telefono'] = 'El teléfono debe contener exactamente 10 dígitos.';
}
if ($ciudad === '' || mb_strlen($ciudad) > 60) {
  $e['ciudad'] = 'Selecciona tu ciudad de origen.';
}
if ($e) responder_json(['error' => 'Datos inválidos.', 'detalles' => $e], 422);

try {
  // El rol NO viene del navegador: se fija aquí en "usuario".
  // Así nadie puede registrarse como administrador mandando un rol falso.
  $st = conexion()->prepare(
    "INSERT INTO usuarios (nombre, correo, password_hash, telefono, ciudad, rol_id)
     VALUES (?, ?, ?, ?, ?, (SELECT id FROM roles WHERE nombre = 'usuario'))"
  );
  $st->execute([$usuario, $correo, password_hash($password, PASSWORD_DEFAULT), $telefono, $ciudad]);
} catch (PDOException $ex) {
  if ($ex->getCode() === '23000') {                       // correo repetido (UNIQUE)
    responder_json(['error' => 'Ese correo ya está registrado.'], 409);
  }
  error_log('Registro: ' . $ex->getMessage());
  responder_json(['error' => 'Error interno del servidor.'], 500);
}

responder_json(['mensaje' => 'Cuenta creada.'], 201);
