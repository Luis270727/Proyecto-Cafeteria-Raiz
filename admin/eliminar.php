<?php
require_once __DIR__.'/../includes/auth.php';requiere_admin();
if($_SERVER['REQUEST_METHOD']!=='POST'){header('Location: productos.php');exit;}
csrf_check();$id=filter_input(INPUT_POST,'id',FILTER_VALIDATE_INT);
if($id){$q=$pdo->prepare("DELETE FROM productos WHERE id=?");$q->execute([$id]);}
header('Location: productos.php');exit;
