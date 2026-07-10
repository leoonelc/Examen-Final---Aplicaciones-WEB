# Examen-Final---Aplicaciones-WEB

Sistema de gestion de transporte escolar desarrollado con Angular y Node.js.

## Estructura

```text
backend/   API REST con Node.js y Express
frontend/  Aplicacion web con Angular
```

## Funciones principales

- Menu principal con pantallas de Inicio, Gestion, Operacion y Reportes.
- Registro en modales para estudiantes, rutas, conductores y vehiculos.
- Listados por modulo con busqueda, edicion y eliminacion.
- Dashboard con resumen operativo.
- Modulo de operacion para rutas, cupos y flota asignada.
- Modulo de reportes con exportacion CSV e impresion para guardar como PDF.

## Ejecutar

Instalar dependencias del backend:

```bash
npm install --prefix backend
npm run backend
```

Instalar dependencias del frontend:

```bash
npm install --prefix frontend
npm run frontend
```

Tambien se puede entrar directamente en cada carpeta:

```bash
cd backend
npm install
npm start
```

```bash
cd frontend
npm install
npm start
```

Aplicacion frontend:

```text
http://127.0.0.1:4200
```

API:

```text
http://127.0.0.1:3000/api
```

## Verificar

```bash
npm run build
npm test
```
