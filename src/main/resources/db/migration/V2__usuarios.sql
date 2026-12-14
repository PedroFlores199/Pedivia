CREATE TABLE usuarios (
    id BIGSERIAL PRIMARY KEY,
    nombre_usuario VARCHAR(100) NOT NULL UNIQUE,
    clave_cifrada VARCHAR(100) NOT NULL,
    rol VARCHAR(50) NOT NULL
);
