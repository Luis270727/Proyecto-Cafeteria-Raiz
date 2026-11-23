<?php
// api/bebidas.php
//   GET  /api/bebidas.php         -> lista completa (200)
//   GET  /api/bebidas.php?id=N    -> una bebida (200) o {"error": "..."} (404)
//   POST /api/bebidas.php         -> crea una bebida (201) o error de validación (422)
//   Otro método                   -> 405

require __DIR__ . '/helpers.php';   // aquí vive responder()

// Archivo donde se guardan las bebidas NUEVAS (las del arreglo base no se tocan).
$archivoNuevas = __DIR__ . '/data/bebidas_nuevas.json';

/**
 * Junta el arreglo base (PHP) con las bebidas guardadas en el JSON.
 */
function obtenerTodas(string $archivoNuevas): array
{
    $base = require __DIR__ . '/data/bebidas_base.php';

    $nuevas = [];
    if (file_exists($archivoNuevas)) {
        $decodificado = json_decode(file_get_contents($archivoNuevas), true);
        // Si el archivo está vacío o dañado, json_decode no devuelve arreglo: lo ignoramos.
        if (is_array($decodificado)) {
            $nuevas = $decodificado;
        }
    }
    return array_merge($base, $nuevas);
}

$metodo = $_SERVER['REQUEST_METHOD'];

/* ------------------------------ GET ------------------------------ */
if ($metodo === 'GET') {
    $bebidas = obtenerTodas($archivoNuevas);

    // Sin ?id=  -> lista completa
    if (!isset($_GET['id'])) {
        responder($bebidas);   // código 200 por defecto
    }

    // Con ?id=N -> validamos que sea un entero antes de buscar
    $id = filter_var($_GET['id'], FILTER_VALIDATE_INT);
    if ($id !== false) {
        foreach ($bebidas as $bebida) {
            if ($bebida['id'] === $id) {
                responder($bebida);
            }
        }
    }
    // id inválido o inexistente -> 404 con mensaje
    responder(['error' => 'No existe una bebida con ese id.'], 404);
}

/* ------------------------------ POST ----------------------------- */
if ($metodo === 'POST') {
    // El front manda JSON en el cuerpo (no un formulario clásico), por eso se lee php://input
    $datos = json_decode(file_get_contents('php://input'), true);

    if (!is_array($datos)) {
        responder(['error' => 'El cuerpo debe ser un JSON válido.'], 422);
    }

    // ---- Validación en el SERVIDOR (aunque el front ya valide) ----
    $nombre      = trim((string)($datos['nombre'] ?? ''));
    $descripcion = trim((string)($datos['descripcion'] ?? ''));
    $precio      = $datos['precio'] ?? null;
    $errores     = [];

    // Regla 1: campos obligatorios + longitud mínima
    if (mb_strlen($nombre) < 3) {
        $errores['nombre'] = 'El nombre es obligatorio y debe tener al menos 3 caracteres.';
    }
    if (mb_strlen($descripcion) < 5) {
        $errores['descripcion'] = 'La descripción es obligatoria y debe tener al menos 5 caracteres.';
    }
    // Regla 2: el precio debe ser un número positivo
    if (!is_numeric($precio) || $precio <= 0) {
        $errores['precio'] = 'El precio debe ser un número mayor que 0.';
    }

    if ($errores) {
        responder(['error' => 'Datos inválidos.', 'detalles' => $errores], 422);
    }

    // ---- Asignar el id en el servidor: último id + 1 ----
    // (se mantiene numérico porque el front compara los ids con Number())
    $bebidas = obtenerTodas($archivoNuevas);
    $ultimoId = 0;
    foreach ($bebidas as $b) {
        $ultimoId = max($ultimoId, $b['id']);
    }

    $nueva = [
        'id'          => $ultimoId + 1,
        'nombre'      => $nombre,
        'descripcion' => $descripcion,
        'precio'      => $precio + 0,   // "55" -> 55 (número, no texto)
    ];

    // ---- Guardar SOLO las nuevas en el archivo JSON ----
    $nuevas = array_values(array_filter($bebidas, fn($b) => $b['id'] > 7)); // 7 = última del arreglo base
    $nuevas[] = $nueva;

    $guardado = file_put_contents(
        $archivoNuevas,
        json_encode($nuevas, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT),
        LOCK_EX   // evita que dos peticiones escriban a la vez
    );
    if ($guardado === false) {
        responder(['error' => 'No se pudo guardar la bebida en el servidor.'], 500);
    }

    responder($nueva, 201);   // 201 = creado
}

/* ------------------------ Cualquier otro método ------------------- */
header('Allow: GET, POST');
responder(['error' => 'Método no permitido.'], 405);