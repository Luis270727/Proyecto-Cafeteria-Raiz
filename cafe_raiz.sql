-- cafe_raiz.sql — Base de datos completa de Café Raíz
-- Ejecutar con un usuario con permisos de administrador (root).
-- ADVERTENCIA: borra la base cafe_raiz y la vuelve a crear.

DROP DATABASE IF EXISTS cafe_raiz;
CREATE DATABASE cafe_raiz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cafe_raiz;

-- ---------- TABLAS ----------
CREATE TABLE roles (
  id     TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE usuarios (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(60)  NOT NULL,
  correo        VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  telefono      CHAR(10)     NULL,
  ciudad        VARCHAR(60)  NULL,
  rol_id        TINYINT UNSIGNED NOT NULL,
  creado_en     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (rol_id) REFERENCES roles(id)
);

CREATE TABLE bebidas (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(80)  NOT NULL UNIQUE,
  descripcion VARCHAR(255) NOT NULL,
  precio      DECIMAL(8,2) NOT NULL CHECK (precio > 0)
);

-- Historial de cambios de precio (sin FK, para conservarlo aunque se borre la bebida)
CREATE TABLE bitacora_precios (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  bebida_id       INT UNSIGNED NOT NULL,
  precio_anterior DECIMAL(8,2) NOT NULL,
  precio_nuevo    DECIMAL(8,2) NOT NULL,
  cambiado_en     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------- DATOS INICIALES ----------
INSERT INTO roles (nombre) VALUES ('administrador'), ('usuario');

INSERT INTO bebidas (nombre, descripcion, precio) VALUES
('Capuchino', 'Espresso, leche vaporizada y espuma cremosa.', 55),
('Latte', 'Suave y con mucha leche, ideal para empezar el día.', 58),
('Té', 'Infusión caliente, a tu elección.', 40),
('Expreso', 'Corto, intenso y sin rodeos.', 38),
('Latte de caramelo', 'Latte con caramelo casero.', 65),
('Americano', 'Espresso alargado con agua caliente.', 42),
('Flat white', 'Doble espresso con leche texturizada y fina.', 62);

-- ---------- VISTA ----------
CREATE VIEW vista_menu AS
  SELECT id, nombre, descripcion, precio FROM bebidas ORDER BY nombre;

-- ---------- TRIGGER Y PROCEDIMIENTO ----------
DELIMITER $$

-- Cada vez que cambia un precio, se guarda en la bitácora
CREATE TRIGGER trg_precio_bebida
AFTER UPDATE ON bebidas
FOR EACH ROW
BEGIN
  IF OLD.precio <> NEW.precio THEN
    INSERT INTO bitacora_precios (bebida_id, precio_anterior, precio_nuevo)
    VALUES (OLD.id, OLD.precio, NEW.precio);
  END IF;
END$$

-- Ajustar precio con transacción
CREATE PROCEDURE sp_ajustar_precio(IN p_id INT UNSIGNED, IN p_precio DECIMAL(8,2))
BEGIN
  START TRANSACTION;
  UPDATE bebidas SET precio = p_precio WHERE id = p_id;
  IF ROW_COUNT() = 0 THEN
    ROLLBACK;
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Bebida no encontrada o el precio es el mismo.';
  END IF;
  COMMIT;
END$$

DELIMITER ;

-- ---------- USUARIO DE LA APLICACIÓN (permisos mínimos, sin DDL) ----------
CREATE USER IF NOT EXISTS 'app_user'@'localhost' IDENTIFIED BY 'AppRaiz#2026';
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON cafe_raiz.* TO 'app_user'@'localhost';
FLUSH PRIVILEGES;
