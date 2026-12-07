<?php
// api/bebidas.php — CRUD de bebidas con MySQL; escritura solo para administrador
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';
session_start();

function exigir_admin(): void {
  if (($_SESSION['usuario']['rol'] ?? '') !== 'administrador') {
    responder_json(['error' => 'Solo el administrador puede hacer esto.'], 403);
  }
}

function bebida_por_id(PDO $pdo, int $id): ?array {
  $st = $pdo->prepare('SELECT * FROM bebidas WHERE id = ?');
  $st->execute([$id]);
  return $st->fetch() ?: null;
}

try {
  $pdo    = conexion();
  $metodo = $_SERVER['REQUEST_METHOD'];
  $id     = isset($_GET['id']) ? (int)$_GET['id'] : null;

  switch ($metodo) {
    case 'GET':
      if ($id !== null) {
        $f = bebida_por_id($pdo, $id);
        if (!$f) responder_json(['error' => 'Bebida no encontrada.'], 404);
        responder_json(formatear_bebida($f));
      }
      responder_json(array_map('formatear_bebida',
        $pdo->query('SELECT * FROM vista_menu')->fetchAll()));
      break;

    case 'POST':                       // agregar bebida
      exigir_admin();
      $d = leer_json_entrada();
      if ($e = validar_bebida($d)) responder_json(['error' => 'Datos inválidos.', 'detalles' => $e], 422);
      try {
        $st = $pdo->prepare('INSERT INTO bebidas (nombre, descripcion, precio) VALUES (?, ?, ?)');
        $st->execute([trim($d['nombre']), trim($d['descripcion']), (float)$d['precio']]);
      } catch (PDOException $ex) {
        if ($ex->getCode() === '23000') responder_json(['error' => 'Ya existe una bebida con ese nombre.'], 409);
        throw $ex;
      }
      responder_json(formatear_bebida(bebida_por_id($pdo, (int)$pdo->lastInsertId())), 201);
      break;

    case 'PUT':                        // editar bebida completa
      exigir_admin();
      if ($id === null) responder_json(['error' => 'Falta el parámetro id.'], 400);
      if (!bebida_por_id($pdo, $id)) responder_json(['error' => 'Bebida no encontrada.'], 404);
      $d = leer_json_entrada();
      if ($e = validar_bebida($d)) responder_json(['error' => 'Datos inválidos.', 'detalles' => $e], 422);
      try {
        $st = $pdo->prepare('UPDATE bebidas SET nombre = ?, descripcion = ?, precio = ? WHERE id = ?');
        $st->execute([trim($d['nombre']), trim($d['descripcion']), (float)$d['precio'], $id]);
      } catch (PDOException $ex) {
        if ($ex->getCode() === '23000') responder_json(['error' => 'Ya existe otra bebida con ese nombre.'], 409);
        throw $ex;
      }
      responder_json(formatear_bebida(bebida_por_id($pdo, $id)));
      break;

    case 'PATCH':                      // ajustar solo el precio (usa el procedimiento)
      exigir_admin();
      if ($id === null) responder_json(['error' => 'Falta el parámetro id.'], 400);
      $d = leer_json_entrada();
      if (!is_numeric($d['precio'] ?? null) || (float)$d['precio'] <= 0) {
        responder_json(['error' => 'El precio debe ser un número mayor que 0.'], 422);
      }
      try {
        $pdo->prepare('CALL sp_ajustar_precio(?, ?)')->execute([$id, (float)$d['precio']]);
      } catch (PDOException $ex) {
        responder_json(['error' => 'Bebida no encontrada o el precio es el mismo.'], 404);
      }
      responder_json(formatear_bebida(bebida_por_id($pdo, $id)));
      break;

    case 'DELETE':                     // eliminar bebida
      exigir_admin();
      if ($id === null) responder_json(['error' => 'Falta el parámetro id.'], 400);
      $st = $pdo->prepare('DELETE FROM bebidas WHERE id = ?');
      $st->execute([$id]);
      if ($st->rowCount() === 0) responder_json(['error' => 'Bebida no encontrada.'], 404);
      responder_json(['mensaje' => 'Bebida eliminada.', 'id' => $id]);
      break;

    default:
      header('Allow: GET, POST, PUT, PATCH, DELETE');
      responder_json(['error' => 'Método no permitido.'], 405);
  }
} catch (Throwable $e) {
  error_log('Error: ' . $e->getMessage());
  responder_json(['error' => 'Error interno del servidor.'], 500);
}