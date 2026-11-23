<?php
// api/data/bebidas_base.php
// Datos INICIALES del menú (antes vivían en data/bebidas.json).
// Ahora son un arreglo PHP: el archivo "devuelve" el arreglo y bebidas.php lo
// recibe con:  $base = require 'data/bebidas_base.php';
// Cada bebida tiene 4 campos: id, nombre, descripcion, precio.
return [
    ['id' => 1, 'nombre' => 'Capuchino',         'descripcion' => 'Espresso, leche vaporizada y espuma cremosa.',        'precio' => 55],
    ['id' => 2, 'nombre' => 'Latte',             'descripcion' => 'Suave y con mucha leche, ideal para empezar el día.', 'precio' => 58],
    ['id' => 3, 'nombre' => 'Té',                'descripcion' => 'Infusión caliente, a tu elección.',                   'precio' => 40],
    ['id' => 4, 'nombre' => 'Expreso',           'descripcion' => 'Corto, intenso y sin rodeos.',                        'precio' => 38],
    ['id' => 5, 'nombre' => 'Latte de caramelo', 'descripcion' => 'Latte con caramelo casero.',                          'precio' => 65],
    ['id' => 6, 'nombre' => 'Americano',         'descripcion' => 'Espresso alargado con agua caliente.',                'precio' => 42],
    ['id' => 7, 'nombre' => 'Flat white',        'descripcion' => 'Doble espresso con leche texturizada y fina.',        'precio' => 62],
];