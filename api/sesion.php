<?php
// Devuelve quién tiene la sesión abierta (solo nombre y rol)
require __DIR__ . '/helpers.php';
session_start();

$u = $_SESSION['usuario'] ?? null;
responder_json($u ? ['nombre' => $u['nombre'], 'rol' => $u['rol']] : ['rol' => null]);