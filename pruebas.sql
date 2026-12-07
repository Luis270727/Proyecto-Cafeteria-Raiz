USE cafe_raiz;

-- 1. El menú sale de la vista
SELECT * FROM vista_menu;

-- 2. Las contraseñas están hasheadas (deben empezar con $2y$10)
SELECT u.id, u.nombre, u.correo, LEFT(u.password_hash, 7) AS inicio_hash, r.nombre AS rol
FROM usuarios u JOIN roles r ON r.id = u.rol_id;

-- 3. Procedimiento con transacción + trigger: cambia el precio y queda en la bitácora
CALL sp_ajustar_precio(1, 60);
SELECT * FROM bitacora_precios;

-- 4. Restaurar el precio original
CALL sp_ajustar_precio(1, 55);

-- 5. Permisos mínimos de app_user (no incluye CREATE, DROP ni ALTER)
SHOW GRANTS FOR 'app_user'@'localhost';

-- 6. Error esperado: bebida inexistente (hace ROLLBACK). Ejecútala al final.
CALL sp_ajustar_precio(999, 50);
