CREATE TABLE rutas (
  ruta_id INTEGER PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  zona VARCHAR(80) NOT NULL,
  hora_salida TIME NOT NULL,
  hora_llegada TIME NOT NULL
);

CREATE TABLE conductores (
  conductor_id INTEGER PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  licencia VARCHAR(40) NOT NULL UNIQUE,
  telefono VARCHAR(30) NOT NULL,
  estado VARCHAR(30) NOT NULL
);

CREATE TABLE vehiculos (
  vehiculo_id INTEGER PRIMARY KEY,
  placa VARCHAR(20) NOT NULL UNIQUE,
  capacidad INTEGER NOT NULL,
  modelo VARCHAR(80) NOT NULL,
  conductor_id INTEGER NOT NULL,
  FOREIGN KEY (conductor_id) REFERENCES conductores(conductor_id)
);

CREATE TABLE estudiantes (
  estudiante_id INTEGER PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  grado VARCHAR(20) NOT NULL,
  direccion VARCHAR(160) NOT NULL,
  telefono_acudiente VARCHAR(30) NOT NULL,
  ruta_id INTEGER,
  FOREIGN KEY (ruta_id) REFERENCES rutas(ruta_id)
);
