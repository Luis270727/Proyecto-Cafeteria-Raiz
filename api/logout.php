<?php
require __DIR__ . '/helpers.php';
session_start();
$_SESSION = [];
session_destroy();
responder_json(['mensaje' => 'Sesión cerrada.']);
