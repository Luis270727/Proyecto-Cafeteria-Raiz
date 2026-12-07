<?php
require_once __DIR__.'/includes/auth.php';
$existe=(int)$pdo->query("SELECT COUNT(*) FROM usuarios WHERE rol='admin'")->fetchColumn();$error='';
if($existe){exit('Ya existe un administrador. Por seguridad, elimina crear_admin.php.');}
if($_SERVER['REQUEST_METHOD']==='POST'){
 csrf_check();$nombre=trim($_POST['nombre']??'');$correo=strtolower(trim($_POST['correo']??''));$pass=$_POST['password']??'';
 if($nombre===''||!filter_var($correo,FILTER_VALIDATE_EMAIL)||strlen($pass)<12)$error='Usa nombre, correo válido y contraseña de al menos 12 caracteres.';
 else{try{$q=$pdo->prepare("INSERT INTO usuarios(usuario,correo,password,telefono,ciudad,rol) VALUES(?,?,?,'0000000000','Administración','admin')");$q->execute([$nombre,$correo,password_hash($pass,PASSWORD_DEFAULT)]);exit('Administrador creado. Elimina ahora crear_admin.php y entra en login.php.');}catch(PDOException $e){$error='No se pudo crear. Verifica el correo.';}}
}
?><!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Crear administrador</title><link rel="stylesheet" href="css/Styles.css"></head><body class="auth-body"><main class="auth-card"><h1>Crear administrador</h1><p>Este formulario solo funciona si todavía no existe un administrador.</p><?php if($error):?><p class="alerta"><?=e($error)?></p><?php endif;?><form method="post"><input type="hidden" name="csrf" value="<?=e(csrf_token())?>"><label>Nombre</label><input name="nombre" required><label>Correo</label><input type="email" name="correo" required><label>Contraseña (mínimo 12 caracteres)</label><input type="password" name="password" minlength="12" required><button class="boton">Crear administrador</button></form></main></body></html>
