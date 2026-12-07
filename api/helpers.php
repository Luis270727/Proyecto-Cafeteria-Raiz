<?php
function responder_json($datos, int $codigo = 200): void {
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function leer_json_entrada(): array {
    $crudo = file_get_contents('php://input');
    $datos = json_decode($crudo ?: '', true);
    if (!is_array($datos)) {
        responder_json(['error' => 'El cuerpo debe ser JSON válido.'], 400);
    }
    return $datos;
}

function validar_bebida(array $d): array {
    $errores = [];
    $nombre      = trim((string)($d['nombre'] ?? ''));
    $descripcion = trim((string)($d['descripcion'] ?? ''));
    $precio      = $d['precio'] ?? null;

    if (mb_strlen($nombre) < 3 || mb_strlen($nombre) > 80) {
        $errores['nombre'] = 'El nombre debe tener entre 3 y 80 caracteres.';
    }
    if (mb_strlen($descripcion) < 5 || mb_strlen($descripcion) > 255) {
        $errores['descripcion'] = 'La descripción debe tener entre 5 y 255 caracteres.';
    }
    if (!is_numeric($precio) || (float)$precio <= 0) {
        $errores['precio'] = 'El precio debe ser un número mayor que 0.';
    }
    return $errores;
}

function formatear_bebida(array $fila): array {
    return [
        'id'          => (int)$fila['id'],
        'nombre'      => $fila['nombre'],
        'descripcion' => $fila['descripcion'],
        'precio'      => (float)$fila['precio'],
    ];
}