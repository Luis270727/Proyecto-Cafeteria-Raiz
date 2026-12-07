<?php
require_once __DIR__.'/includes/auth.php';$error='';
if($_SERVER['REQUEST_METHOD']==='POST'){
 csrf_check();$correo=strtolower(trim($_POST['correo']??''));$pass=$_POST['password']??'';
 $q=$pdo->prepare("SELECT id,usuario,correo,password,rol FROM usuarios WHERE correo=?");$q->execute([$correo]);$u=$q->fetch();
 if($u&&password_verify($pass,$u['password'])){
  session_regenerate_id(true);$_SESSION['usuario']=['id'=>$u['id'],'usuario'=>$u['usuario'],'correo'=>$u['correo'],'rol'=>$u['rol']];
  header('Location: '.($u['rol']==='admin'?'admin/index.php':'index.php'));exit;
 }$error='Correo o contraseña incorrectos.';
}
?><!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Iniciar sesión | Café Raíz</title><link rel="stylesheet" href="css/Styles.css"></head><body class="auth-body"><main class="auth-card"><a href="index.php">← Volver a Café Raíz</a><div class="icono-cafe">☕</div><h1>Bienvenido de nuevo</h1><p class="descripcion">Inicia sesión en Café Raíz.</p>
<?php if(isset($_GET['registro'])):?><p class="exito">Cuenta creada correctamente. Ya puedes iniciar sesión.</p><?php endif;?>
<?php if($error):?><p class="alerta"><?=e($error)?></p><?php endif;?>
<form method="post"><input type="hidden" name="csrf" value="<?=e(csrf_token())?>"><label>Correo electrónico</label><input type="email" name="correo" required><label>Contraseña</label><input type="password" name="password" required><button class="boton" type="submit">Iniciar sesión</button></form><p>¿No tienes cuenta? <a href="registro.php">Regístrate</a></p></main></body></html>
