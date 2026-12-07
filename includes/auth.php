<?php
if(session_status()===PHP_SESSION_NONE){session_start();}
require_once __DIR__.'/../config/database.php';
function e($v){return htmlspecialchars((string)$v,ENT_QUOTES,'UTF-8');}
function csrf_token(){
 if(empty($_SESSION['csrf'])) $_SESSION['csrf']=bin2hex(random_bytes(32));
 return $_SESSION['csrf'];
}
function csrf_check(){
 if(!hash_equals($_SESSION['csrf']??'',$_POST['csrf']??'')){http_response_code(403);exit('Solicitud no válida. Recarga la página.');}
}
function usuario(){return $_SESSION['usuario']??null;}
function requiere_login(){
 if(!usuario()){header('Location: /cafe_raiz/login.php');exit;}
}
function requiere_admin(){
 requiere_login();
 if(($_SESSION['usuario']['rol']??'')!=='admin'){http_response_code(403);exit('Acceso denegado.');}
}
