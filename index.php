<?php
require_once __DIR__.'/includes/auth.php';
$productos=$pdo->query("SELECT * FROM productos WHERE disponible=1 ORDER BY FIELD(categoria,'bebida','alimento','postre'),nombre")->fetchAll();
$u=usuario();
?>
<!DOCTYPE html><html lang="es"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Café Raíz</title><meta name="description" content="Café artesanal, repostería casera y encuentros culturales.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Work+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/Styles.css">
</head><body>
<header class="topbar"><div class="topbar-inner">
<a class="marca" href="#inicio">Café Raíz</a>
<nav id="menu-principal"><ul><li><a href="#menu">Menú</a></li><li><a href="#especialidades">Especialidades</a></li><li><a href="#historia">Historia</a></li><li><a href="#contacto">Contacto</a></li></ul></nav>
<div class="acciones">
<?php if($u): ?><span class="saludo">Hola, <?=e($u['usuario'])?></span><?php if($u['rol']==='admin'):?><a class="boton" href="admin/index.php">Administrar</a><?php endif;?>
<a class="boton" href="logout.php">Salir</a>
<?php else: ?><a class="boton" href="login.php">Iniciar sesión</a><a class="boton" href="registro.php">Registrarme</a><?php endif;?>
<a href="#carrito" class="icono-btn carrito-btn" aria-label="Ir al carrito">🛒<span id="carrito-contador" class="carrito-contador">0</span></a>
<button id="btn-tema" class="icono-btn" type="button" aria-label="Cambiar tema">🌙</button>
<button id="btn-menu" class="icono-btn hamburguesa" type="button" aria-expanded="false" aria-controls="menu-principal">☰</button>
</div></div></header>
<section class="portada" id="inicio"><div class="portada-inner"><div><p class="sobrelinea">CAFÉ ARTESANAL · REPOSTERÍA CASERA</p><h1>Café Raíz</h1><p>Una taza, una historia y un lugar para quedarse. Vuelve al origen y disfruta cada momento.</p><a class="boton" href="#menu">Descubre nuestro menú</a></div><img src="img/Latte.png" alt="Latte con arte de corazón en espuma" onerror="this.src='https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=900'"></div></section>
<div class="contenedor"><aside class="lateral"><nav><h2>Conócenos</h2><ul><li><a href="#carrito">Mi carrito</a></li><li><a href="#favoritos">Favoritos</a></li><li><a href="#historia">Historia</a></li><li><a href="#reservaciones">Reservaciones</a></li></ul></nav></aside>
<main>
<section id="menu"><h2>Nuestro menú</h2><p>Elige tus bebidas y antojos favoritos.</p>
<input type="search" id="buscador" class="buscador" placeholder="Buscar en el menú..." aria-label="Buscar">
<div class="filtros"><button class="filtro activo" data-filtro="todos">Todo</button><button class="filtro" data-filtro="bebida">Bebidas</button><button class="filtro" data-filtro="alimento">Alimentos</button><button class="filtro" data-filtro="postre">Postres</button></div>
<div id="menu-tarjetas" class="tarjetas">
<?php foreach($productos as $p):?><article class="tarjeta" data-id="<?=$p['id']?>" data-nombre="<?=e(mb_strtolower($p['nombre']))?>" data-categoria="<?=$p['categoria']?>" data-precio="<?=$p['precio']?>">
<?php if($p['imagen']):?><img class="producto-img" src="<?=e($p['imagen'])?>" alt="<?=e($p['nombre'])?>" onerror="this.style.display='none'"><?php else:?><div class="producto-placeholder">☕</div><?php endif;?>
<span class="categoria"><?=e(ucfirst($p['categoria']))?></span><h3><?=e($p['nombre'])?></h3><p><?=e($p['descripcion'])?></p>
<div class="tarjeta-pie"><strong class="precio">$<?=number_format($p['precio'],2)?> MXN</strong><div class="tarjeta-acciones"><button class="btn-agregar" type="button">Agregar</button><button class="btn-fav" type="button" aria-label="Agregar a favoritos">♡</button></div></div></article><?php endforeach;?>
</div><p id="sin-resultados" class="sin-resultados" hidden>No encontramos productos con esa búsqueda.</p>
</section>
<section id="carrito"><h2>Mi carrito</h2><p id="carrito-vacio" class="sin-resultados">Tu carrito está vacío. Agrega algo delicioso del menú.</p><ul id="carrito-lista" class="carrito-lista"></ul><p class="carrito-total">Total: <strong id="carrito-total">$0.00 MXN</strong></p><button id="btn-vaciar" class="btn-reintentar" type="button">Vaciar carrito</button><p class="nota">El carrito es una demostración local. No se procesan pagos ni se guardan datos bancarios.</p></section>
<section id="favoritos"><h2>Mis favoritos</h2><p id="sin-favoritos" class="sin-resultados">Aún no tienes favoritos.</p><ul id="lista-favoritos" class="favoritos-lista"></ul></section>
<section id="especialidades"><h2>Especialidades de la casa</h2><div class="especialidades"><article><h3>Latte de vainilla artesanal</h3><p>Preparado con vainilla natural.</p></article><article><h3>Cold brew</h3><p>Extracción en frío, fresco y ligero.</p></article><article><h3>Repostería casera</h3><p>Brownies y pan recién horneados.</p></article></div></section>
<section id="historia"><h2>Historia de nuestro café</h2><p>En Café Raíz creemos que cada taza cuenta una historia. Creamos un espacio para estudiantes, profesionales y familias, donde el café artesanal y la convivencia se encuentran.</p><p>También celebramos lecturas de poesía, conciertos acústicos y talleres de barismo.</p></section>
<section id="reservaciones"><h2>Reservaciones</h2><p>Visítanos y disfruta de un espacio pensado para compartir. Para reservar una mesa, contáctanos.</p></section>
<section id="contacto"><h2>Contacto</h2><p>Dirección: agrega aquí tu dirección.<br>Horario: agrega aquí tu horario.<br>Teléfono o correo: agrega aquí tu contacto.</p></section>
</main></div><footer><p>© <?=date('Y')?> Café Raíz · El sabor que conecta contigo</p></footer>
<script src="js/cafeteria.js"></script></body></html>
