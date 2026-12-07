<?php
require_once __DIR__.'/includes/auth.php';
$error='';
if($_SERVER['REQUEST_METHOD']==='POST'){
 csrf_check();
 $nombre=trim($_POST['usuario']??'');$correo=strtolower(trim($_POST['correo']??''));$pass=$_POST['password']??'';
 $tel=preg_replace('/\D/','',$_POST['telefono']??'');$ciudad=trim($_POST['ciudad']??'');
 if(mb_strlen($nombre)<3||!filter_var($correo,FILTER_VALIDATE_EMAIL)||strlen($pass)<8||strlen($tel)!==10||$ciudad===''||!isset($_POST['acepto'])) $error='Revisa los datos. La contraseña requiere 8 caracteres y el teléfono 10 dígitos.';
 else{
  try{$q=$pdo->prepare("INSERT INTO usuarios(usuario,correo,password,telefono,ciudad,rol) VALUES(?,?,?,?,?,'cliente')");$q->execute([$nombre,$correo,password_hash($pass,PASSWORD_DEFAULT),$tel,$ciudad]);header('Location: login.php?registro=ok');exit;}
  catch(PDOException $ex){$error='Ese correo ya está registrado.';}
 }
}
?><!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Registro | Café Raíz</title><link rel="stylesheet" href="css/Styles.css"></head><body class="auth-body"><main class="auth-card"><a href="index.php">← Volver a Café Raíz</a><div class="icono-cafe">☕</div><h1>¡Únete a Café Raíz!</h1><p class="descripcion">Crea tu cuenta y disfruta de nuestra experiencia.</p>
<?php if($error):?><p class="alerta"><?=e($error)?></p><?php endif;?>
<form method="post"><input type="hidden" name="csrf" value="<?=e(csrf_token())?>">
<label>Nombre de usuario</label><input name="usuario" minlength="3" required value="<?=e($_POST['usuario']??'')?>">
<label>Correo electrónico</label><input type="email" name="correo" required value="<?=e($_POST['correo']??'')?>">
<label>Contraseña</label><input type="password" name="password" minlength="8" required>
<label>Número de teléfono</label><input type="tel" name="telefono" maxlength="10" pattern="[0-9]{10}" required>
<label>Ciudad</label><input name="ciudad" required value="<?=e($_POST['ciudad']??'')?>">
<label class="check"><input type="checkbox" name="acepto" required> Acepto los términos y condiciones.</label>
<button class="boton" type="submit">Crear mi cuenta</button></form><p>¿Ya tienes cuenta? <a href="login.php">Inicia sesión</a></p></main></body></html>
