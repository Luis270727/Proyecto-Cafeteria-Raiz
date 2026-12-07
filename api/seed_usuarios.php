<?php
// Uso: php api/seed_usuarios.php CONTRASEÑA_ROOT_DE_MYSQL
if ($argc < 2) {
  exit("Uso: php api/seed_usuarios.php CONTRASEÑA_ROOT\n");
}

$pdo = new PDO('mysql:host=localhost;dbname=cafe_raiz;charset=utf8mb4',
               'root', $argv[1],
               [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

$usuarios = [
  ['Administrador', 'admin@cafearaiz.com',   'Admin#Raiz2026',   'administrador'],
  ['Cliente',       'cliente@cafearaiz.com', 'Cliente#Raiz2026', 'usuario'],
];

$st = $pdo->prepare(
  'INSERT INTO usuarios (nombre, correo, password_hash, rol_id)
   VALUES (?, ?, ?, (SELECT id FROM roles WHERE nombre = ?))
   ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)'
);

foreach ($usuarios as [$nombre, $correo, $pass, $rol]) {
  $st->execute([$nombre, $correo, password_hash($pass, PASSWORD_DEFAULT), $rol]);
}
echo "Usuarios creados.\n";