<?php
// api/helpers.php
// Funciones reutilizables por todos los endpoints de la API.
// Se carga con: require __DIR__ . '/helpers.php';

/**
 * Envía una respuesta JSON con el código de estado indicado y termina el script.
 * Así TODAS las respuestas de la API salen siempre en JSON y con el código correcto
 * (200, 201, 404, 405, 422...), sin repetir header()/json_encode() en cada endpoint.
 */
function responder($datos, int $codigo = 200): void
{
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    // JSON_UNESCAPED_UNICODE: para que "Té" no salga como "T\u00e9"
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}