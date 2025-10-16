# BullMQ CSV NestJS

## Descripción

Este proyecto es una aplicación construida con **NestJS** que demuestra el procesamiento asíncrono de archivos CSV utilizando **BullMQ** (sistema de colas basado en Redis). La aplicación permite subir archivos CSV y procesarlos de forma eficiente mediante un sistema de colas distribuidas, mostrando el progreso en tiempo real.

### ¿Qué hace este proyecto?

- **Carga de archivos CSV**: Permite subir archivos CSV mediante una API REST
- **Procesamiento asíncrono**: Utiliza BullMQ para encolar y procesar archivos CSV de forma asíncrona
- **Seguimiento de progreso**: Muestra una barra de progreso en consola durante el procesamiento
- **Procesamiento directo**: Ofrece una alternativa para procesar CSV sin usar colas (para comparación de rendimiento)
- **Almacenamiento**: Guarda los archivos subidos en el directorio `uploads/`

### Arquitectura

El proyecto está organizado en los siguientes módulos:

#### 📁 `src/csv/`
- **`csv.controller.ts`**: Controlador REST con dos endpoints principales:
  - `POST /csv/upload`: Sube un archivo CSV y lo encola para procesamiento asíncrono
  - `POST /csv/process-direct`: Procesa el CSV directamente sin usar la cola

#### 📁 `src/bullmq/`
- **`bullmq.provider.ts`**: Proveedor que crea y exporta la instancia de la cola de BullMQ
- **`csv.worker.ts`**: Worker que procesa los jobs de la cola, incluye:
  - Lectura y parsing de archivos CSV
  - Contador de líneas procesadas
  - Actualización de progreso en Redis
  - Renderizado de barra de progreso en consola

#### 📁 `src/`
- **`app.module.ts`**: Módulo principal que importa CsvModule y BullmqModule
- **`main.ts`**: Punto de entrada de la aplicación (servidor en puerto 3000)

### Stack Tecnológico

- **Framework**: NestJS v10
- **Sistema de colas**: BullMQ v5
- **Base de datos en memoria**: Redis (ioredis)
- **Procesamiento CSV**: csv-parse
- **Carga de archivos**: Multer
- **Lenguaje**: TypeScript

## Prerrequisitos

Antes de ejecutar el proyecto, asegúrate de tener instalado:

- **Node.js** (v16 o superior)
- **Redis** (v6 o superior) corriendo en `localhost:6379`

### Instalación de Redis

**Windows:**
```bash
# Usar WSL o instalar Redis desde https://github.com/microsoftarchive/redis/releases
```

**Linux/Mac:**
```bash
# Linux
sudo apt-get install redis-server

# Mac
brew install redis
brew services start redis
```

## Instalación

```bash
$ npm install
```

## Ejecutar Redis

Asegúrate de que Redis esté corriendo antes de iniciar la aplicación:

```bash
# Linux/Mac
redis-server

# Verificar que Redis esté corriendo
redis-cli ping
# Debería responder: PONG
```

## Ejecutar la aplicación

```bash
# Modo desarrollo
$ npm run start:dev

# Modo producción
$ npm run build
$ npm run start:prod
```

La aplicación estará disponible en `http://localhost:3000`

## Uso

### 1. Subir y procesar CSV con cola (asíncrono)

```bash
curl -X POST http://localhost:3000/csv/upload \
  -F "file=@/ruta/a/tu/archivo.csv"
```

**Respuesta:**
```json
{
  "message": "CSV encolado para procesamiento",
  "savedAs": "1759437409039-movies_dataset.csv"
}
```

El procesamiento se ejecutará en background y verás el progreso en la consola del servidor:

```
📁 Procesando archivo con 5000 filas...

📊 [███████████████░░░░░░░░░░░░░░░] 50%
```

### 2. Procesar CSV directamente (síncrono)

```bash
curl -X POST http://localhost:3000/csv/process-direct \
  -F "file=@/ruta/a/tu/archivo.csv"
```

**Respuesta:**
```json
{
  "message": "✅ Procesamiento directo terminado",
  "rowsProcessed": 5000,
  "timeSeconds": 2.345
}
```

## Estructura del Proyecto

```
bullmq-csv-nest/
├── src/
│   ├── bullmq/
│   │   ├── bullmq.module.ts      # Módulo de BullMQ
│   │   ├── bullmq.provider.ts    # Proveedor de la cola
│   │   └── csv.worker.ts         # Worker que procesa los CSV
│   ├── csv/
│   │   ├── csv.controller.ts     # Controlador REST
│   │   └── csv.module.ts         # Módulo CSV
│   ├── app.module.ts             # Módulo principal
│   └── main.ts                   # Punto de entrada
├── uploads/                      # Archivos CSV subidos
├── package.json
└── README.md
```

## Testing

```bash
# Tests unitarios
$ npm run test

# Tests e2e
$ npm run test:e2e

# Cobertura de tests
$ npm run test:cov
```

## Características Técnicas

### BullMQ Worker
- **Procesamiento asíncrono**: Los jobs se procesan en background
- **Persistencia**: Los jobs se almacenan en Redis
- **Progreso en tiempo real**: Actualiza el progreso cada 10,000 filas
- **Eventos**: Emite eventos de `completed` y `failed`

### Performance
- Puede procesar archivos CSV grandes (millones de filas)
- La barra de progreso actualiza cada 10,000 filas para optimizar rendimiento
- Usa streams de Node.js para lectura eficiente de archivos

### Comparación: Cola vs Directo
- **Con cola (`/upload`)**: Asíncrono, no bloquea la API, escalable
- **Directo (`/process-direct`)**: Síncrono, útil para benchmarking

## Scripts Disponibles

```bash
npm run start          # Ejecutar en modo normal
npm run start:dev      # Ejecutar en modo desarrollo (watch)
npm run start:prod     # Ejecutar en modo producción
npm run build          # Compilar el proyecto
npm run lint           # Ejecutar linter
npm run format         # Formatear código con Prettier
```

## Licencia

Este proyecto es UNLICENSED (privado).

## Autor

Proyecto de demostración de procesamiento de CSV con BullMQ y NestJS.
