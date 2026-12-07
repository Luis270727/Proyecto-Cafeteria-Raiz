<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';
session_start();

$d  = leer_json_entrada();
$st = conexion()->prepare(
  'SELECT u.id, u.nombre, u.password_hash, r.nombre AS rol
   FROM usuarios u JOIN roles r ON r.id = u.rol_id
   WHERE u.correo = ?'
);
$st->execute([trim($d['correo'] ?? '')]);
$u = $st->fetch();

if (!$u || !password_verify($d['password'] ?? '', $u['password_hash'])) {
  responder_json(['error' => 'Correo o contraseña incorrectos.'], 401);
}

session_regenerate_id(true);
$_SESSION['usuario'] = ['id' => $u['id'], 'nombre' => $u['nombre'], 'rol' => $u['rol']];
responder_json(['nombre' => $u['nombre'], 'rol' => $u['rol']]);