<?php
// Lee las variables de ../.env (sin librerías externas)
function cargar_env(string $ruta): array {
  $vars = [];
  if (!is_readable($ruta)) return $vars;
  foreach (file($ruta, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $linea) {
    $linea = trim($linea);
    if ($linea === '' || $linea[0] === '#' || strpos($linea, '=') === false) continue;
    [$clave, $valor] = explode('=', $linea, 2);
    $vars[trim($clave)] = trim($valor, " \t\"'");
  }
  return $vars;
}

function conexion(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;

  $env  = cargar_env(__DIR__ . '/../.env');
  $host = $env['DB_HOST'] ?? 'localhost';
  $base = $env['DB_NAME'] ?? 'cafe_raiz';

  $pdo = new PDO(
    "mysql:host=$host;dbname=$base;charset=utf8mb4",
    $env['DB_USER'] ?? 'app_user',
    $env['DB_PASS'] ?? '',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
     PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
  );
  return $pdo;
}
