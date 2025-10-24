# BullMQ CSV NestJS - Sistema ETL de Alta Performance

<div align="center">

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![BullMQ](https://img.shields.io/badge/BullMQ-FF6B6B?style=for-the-badge)
![SonarQube](https://img.shields.io/badge/SonarQube-4E9BCD?style=for-the-badge&logo=sonarqube&logoColor=white)

**Sistema ETL enterprise-grade para procesamiento masivo de archivos CSV con colas distribuidas y monitoreo en tiempo real**

> 🚧 **Estado del Proyecto**: En progreso. El sistema procesa correctamente archivos CSV masivos pero está siendo optimizado para mejorar performance y manejo de errores.

[Características](#-características-principales) • [Instalación](#-instalación) • [API](#-api-endpoints) • [Monitoreo](#-monitoreo-y-métricas)

</div>

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características Principales](#-características-principales)
- [Stack Tecnológico](#-stack-tecnológico)
- [Arquitectura](#-arquitectura)
  - [Diagrama General](#diagrama-general)
  - [Flujo de Procesamiento](#flujo-de-procesamiento-csv)
  - [Sistema de Colas](#sistema-de-colas)
- [Modelo de Datos](#-modelo-de-datos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [API Endpoints](#-api-endpoints)
  - [Import de CSVs](#1-import-de-csvs)
  - [CRUD de Entidades](#2-crud-de-entidades)
  - [Monitoreo](#3-monitoreo)
- [Flujo Completo de Endpoints](#-flujo-completo-de-endpoints)
- [Monitoring y Métricas](#-monitoreo-y-métricas)
- [Performance](#-performance)
- [Documentación Adicional](#-documentación-adicional)

---

## 🎯 Descripción

Sistema ETL (Extract, Transform, Load) construido con **NestJS** y **BullMQ** para procesamiento masivo y asíncrono de archivos CSV. Diseñado para manejar millones de registros de forma eficiente mediante procesamiento por chunks, colas distribuidas y monitoring en tiempo real.

### ✨ ¿Qué hace este proyecto?

- ✅ **Importa archivos CSV masivos** (1M+ registros) en PostgreSQL
- ✅ **Procesa en chunks** para optimizar memoria y performance  
- ✅ **Sistema de colas distribuidas** con BullMQ para procesamiento asíncrono
- ✅ **Monitoring en tiempo real** con WebSocket y dashboard interactivo
- ✅ **CRUD completo** para todas las entidades (Genres, Countries, Actors, Directors, Movies)
- ✅ **Métricas Prometheus** y visualización con charts
- ✅ **Bull Board** para administración de colas
- ✅ **Procesamiento directo** de IDs sin validación de foreign keys

---

## ✨ Características Principales

### 🚀 Procesamiento Masivo
- **Chunks inteligentes**: Divide archivos grandes en chunks de 5000 registros
- **Procesamiento paralelo**: 5 workers concurrentes por defecto
- **Bulk inserts optimizados**: Hasta 4000 registros por query
- **Procesamiento directo**: Convierte IDs del CSV directamente sin validación de foreign keys

### 📊 Monitoreo en Tiempo Real
- **Dashboard interactivo**: Visualización de progreso con WebSocket
- **Métricas Prometheus**: CPU, RAM, RPS, duración de chunks
- **Bull Board**: UI para administrar colas y jobs
- **Barra de progreso**: Actualización en consola y dashboard

### 🔄 Arquitectura Asíncrona
- **BullMQ**: Sistema de colas basado en Redis
- **Reintentos automáticos**: 3 intentos con backoff exponencial
- **Persistencia**: Jobs sobreviven a reinicios del servidor
- **Eventos en tiempo real**: WebSocket para notificaciones

### 🎨 API REST Completa
- **Swagger UI**: Documentación interactiva en `/docs`
- **Validación automática**: DTOs con class-validator
- **Paginación**: Para todas las consultas GET
- **Eager loading**: Incluye relaciones automáticamente

---

## 🛠️ Stack Tecnológico

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **NestJS** | ^11.1.6 | Framework backend |
| **TypeScript** | ^5.9.3 | Lenguaje |
| **PostgreSQL** | 17 | Base de datos |
| **TypeORM** | ^0.3.27 | ORM |
| **Redis** | Latest | Store de colas |
| **BullMQ** | ^5.61.0 | Sistema de colas |
| **Bull Board** | ^6.13.1 | UI para colas |
| **Socket.IO** | ^4.8.1 | WebSocket real-time |
| **Prometheus Client** | ^15.1.3 | Métricas |
| **CSV-Parse** | ^6.1.0 | Procesamiento CSV |
| **Multer** | ^2.0.2 | Upload de archivos |
| **Swagger** | ^11.2.1 | Documentación API |
| **SonarQube** | ^3.1.0 | Análisis de calidad de código |
| **Nginx** | Alpine | Reverse proxy (producción) |

---

## 🏗️ Arquitectura

### Diagrama General

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENTE / FRONTEND                                 │
│                         (Dashboard / API REST)                               │
└────────────────────────────┬────────────────────────────────────────────────┘
                             │
                             │ HTTP / WebSocket
                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          NESTJS APPLICATION                                  │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                         CONTROLLERS LAYER                              │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐  ┌─────────┐ │ │
│  │  │   CSV    │  │  Genre   │  │ Country  │  │ Actors  │  │ Movies  │ │ │
│  │  │Controller│  │Controller│  │Controller│  │Controller│ │Controller│ │ │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘  └────┬────┘ │ │
│  └───────┼─────────────┼─────────────┼─────────────┼────────────┼──────┘ │
│          │             │             │             │            │          │
│  ┌───────┼─────────────┼─────────────┼─────────────┼────────────┼──────┐ │
│  │       ▼             ▼             ▼             ▼            ▼      │ │
│  │                         SERVICES LAYER                              │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐  ┌─────────┐│ │
│  │  │BulkImport│  │  Genre   │  │ Country  │  │ Actors  │  │ Movies  ││ │
│  │  │ Service  │  │ Service  │  │ Service  │  │ Service │  │ Service ││ │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘  └────┬────┘│ │
│  └───────┼─────────────┼─────────────┼─────────────┼────────────┼──────┘ │
│          │             │             │             │            │          │
│          ▼             └──────┬──────┴─────┬───────┴────────────┘          │
│  ┌────────────────┐           │            │                               │
│  │ BullMQ Provider├───────────┘            │                               │
│  │  (Queue Setup) │                        │                               │
│  └───────┬────────┘                        │                               │
│          │                                 │                               │
└──────────┼─────────────────────────────────┼───────────────────────────────┘
           │                                 │
           │ Enqueue Jobs                    │ Direct DB Read
           ▼                                 ▼
┌──────────────────────────┐    ┌───────────────────────────────────────────┐
│         REDIS            │    │           POSTGRESQL                      │
│   (Queue Persistence)    │    │     ┌────────────────────────────────┐   │
│                          │    │     │  Entities:                     │   │
│  ┌────────────────────┐  │    │     │  • genres (8 rows)             │   │
│  │  csv-imports queue │  │    │     │  • countries (~240 rows)       │   │
│  │  ┌──────────────┐  │  │    │     │  • actors (~50K rows)          │   │
│  │  │ Job 1: chunk │  │  │    │     │  • directors (~10K rows)       │   │
│  │  │   0-5000     │  │  │    │     │  • movies (1M+ rows)           │   │
│  │  ├──────────────┤  │  │    │     │                                │   │
│  │  │ Job 2: chunk │  │  │    │     │  Indexes:                      │   │
│  │  │  5000-10000  │  │  │    │     │  • idx_movie_title_year        │   │
│  │  ├──────────────┤  │  │    │     │  • idx_movie_title             │   │
│  │  │     ...      │  │  │    │     │  • idx_genre_name              │   │
│  │  └──────────────┘  │  │    │     │  • idx_country_name            │   │
│  └────────────────────┘  │    │     │  • idx_actor_name              │   │
│                          │    │     │  • idx_director_name           │   │
│  Status Tracking:        │    │     └────────────────────────────────┘   │
│  • waiting: 50           │    │                                           │
│  • active: 5             │    │     Connection Pool: 20 max, 5 min        │
│  • completed: 100        │    └───────────────────────────────────────────┘
│  • failed: 0             │                          ▲
└──────────┬───────────────┘                          │
           │                                          │ Bulk Insert
           │ Pick Jobs                                │ (4000 rows/query)
           ▼                                          │
┌───────────────────────────────────────────────────────────────────────────┐
│                           BULLMQ WORKERS                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │                    BulkImportWorker (Concurrency: 5)                │  │
│  │                                                                     │  │
│  │  Worker 1: Processing chunk 1  ┐                                   │  │
│  │  Worker 2: Processing chunk 2  │  Parallel Processing              │  │
│  │  Worker 3: Processing chunk 3  │  (5 chunks simultaneously)        │  │
│  │  Worker 4: Processing chunk 4  │                                   │  │
│  │  Worker 5: Processing chunk 5  ┘                                   │  │
│  │                                                                     │  │
│  │  Process Flow per Chunk:                                           │  │
│  │  1. Read CSV chunk (startLine → endLine)                          │  │
│  │  2. Transform records (validate, map, clean)                      │  │
│  │  3. Convert CSV IDs to integers (no FK validation)               │  │
│  │  4. Bulk insert to PostgreSQL                                     │  │
│  │  5. Update metrics (Prometheus)                                   │  │
│  │  6. Emit progress (WebSocket)                                     │  │
│  │  7. Render progress bar (Console)                                 │  │
│  │                                                                     │  │
│  │  Data Processing (Direct ID conversion):                          │  │
│  │  • country_id: parseInt(csv.country_id)                           │  │
│  │  • genre_id: parseInt(csv.genre_id)                               │  │
│  │  • director_id: parseInt(csv.director_id)                         │  │
│  │  • actor_id: parseInt(csv.actor_id)                               │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  Additional Workers (CRUD operations - not used in bulk import)    │  │
│  │  • GenreWorker:    genre-operations queue                          │  │
│  │  • CountryWorker:  country-operations queue                        │  │
│  │  • ActorWorker:    actor-operations queue                          │  │
│  │  • DirectorWorker: director-operations queue                       │  │
│  │  • MovieWorker:    movie-operations queue                          │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────┬──────────────────────────────────────────┘
                                 │
                                 │ Emit Events
                                 ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                      MONITORING & METRICS                                   │
│  ┌──────────────────────┐  ┌────────────────────┐  ┌──────────────────┐   │
│  │  MonitorGateway      │  │ MonitoringService  │  │ SystemService    │   │
│  │  (WebSocket)         │  │ (Prometheus)       │  │ (System Stats)   │   │
│  │                      │  │                    │  │                  │   │
│  │  Events:             │  │  Metrics:          │  │  Stats:          │   │
│  │  • progress          │  │  • processed_total │  │  • CPU %         │   │
│  │  • rate              │  │  • chunk_duration  │  │  • RAM (RSS/Heap)│   │
│  │  • sys               │  │  • default_metrics │  │  • Load Avg      │   │
│  │                      │  │                    │  │  • Disk I/O      │   │
│  │  → Dashboard         │  │  → /metrics        │  │  → WebSocket     │   │
│  │    (Real-time UI)    │  │    (Prometheus)    │  │    every 2s      │   │
│  └──────────────────────┘  └────────────────────┘  └──────────────────┘   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      Bull Board (Port 3030)                          │  │
│  │  • View all queues                                                   │  │
│  │  • Monitor jobs (waiting, active, completed, failed)                │  │
│  │  • Retry failed jobs                                                 │  │
│  │  • Clean old jobs                                                    │  │
│  │  • View logs and stack traces                                       │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Flujo de Procesamiento CSV

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. UPLOAD DE ARCHIVO CSV                                                │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            │ POST /csv/import/{entity}
                            │ Content-Type: multipart/form-data
                            │ file: movies.csv (1,000,000 rows)
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 2. CSV CONTROLLER                                                       │
│    • Multer interceptor guarda archivo en ./uploads/                   │
│    • Genera nombre único: timestamp-filename.csv                       │
│    • Obtiene ruta completa: /app/uploads/1234567890-movies.csv        │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 3. BULK IMPORT SERVICE                                                  │
│    ┌────────────────────────────────────────────────────────────────┐  │
│    │ 3.1. Count Lines                                               │  │
│    │      • Lee archivo en stream                                   │  │
│    │      • Cuenta '\n' characters                                  │  │
│    │      • Result: 1,000,000 líneas (-1 header = 999,999 datos)  │  │
│    └────────────────────────────────────────────────────────────────┘  │
│    ┌────────────────────────────────────────────────────────────────┐  │
│    │ 3.2. Calculate Chunks                                         │  │
│    │      • chunkSize: 5,000 (configurable)                        │  │
│    │      • totalChunks: 999,999 / 5,000 = 200 chunks              │  │
│    │                                                                │  │
│    │      Chunk Info:                                              │  │
│    │      • Chunk 0:   lines 0 → 5,000                            │  │
│    │      • Chunk 1:   lines 5,000 → 10,000                       │  │
│    │      • Chunk 2:   lines 10,000 → 15,000                      │  │
│    │      • ...                                                     │  │
│    │      • Chunk 199: lines 995,000 → 999,999                    │  │
│    └────────────────────────────────────────────────────────────────┘  │
│    ┌────────────────────────────────────────────────────────────────┐  │
│    │ 3.3. Create Jobs                                              │  │
│    │      jobs = [                                                 │  │
│    │        {                                                      │  │
│    │          name: 'import-movies-chunk',                        │  │
│    │          data: {                                             │  │
│    │            filePath: '/app/uploads/1234567890-movies.csv',  │  │
│    │            entity: 'movies',                                 │  │
│    │            chunk: { chunkIndex: 0, startLine: 0, ... },     │  │
│    │            chunkSize: 5000                                   │  │
│    │          },                                                   │  │
│    │          opts: { attempts: 3, backoff: exponential }        │  │
│    │        },                                                     │  │
│    │        ... (200 jobs total)                                  │  │
│    │      ]                                                        │  │
│    └────────────────────────────────────────────────────────────────┘  │
│    ┌────────────────────────────────────────────────────────────────┐  │
│    │ 3.4. Enqueue Batch                                            │  │
│    │      • await csvQueue.addBulk(jobs)                           │  │
│    │      • All 200 jobs added to Redis in one operation          │  │
│    │      • Initial state: 'waiting'                               │  │
│    └────────────────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 4. RESPONSE INMEDIATA                                                   │
│    HTTP 201 Created                                                     │
│    {                                                                    │
│      "message": "Importación de movies iniciada",                      │
│      "entity": "movies",                                               │
│      "totalRecords": 999999,                                           │
│      "totalChunks": 200,                                               │
│      "chunkSize": 5000,                                                │
│      "queueName": "csv-imports",                                       │
│      "estimatedTime": "~7 minutos"                                     │
│    }                                                                    │
└─────────────────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════════════
                        PROCESAMIENTO EN BACKGROUND
═══════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────┐
│ 5. REDIS QUEUE                                                          │
│    csv-imports queue:                                                   │
│    ┌─────────────────────────────────────────────────────────────────┐ │
│    │ [waiting] Job 1, Job 2, Job 3, ..., Job 195-200 (195 waiting)  │ │
│    │ [active]  Job 1, Job 2, Job 3, Job 4, Job 5     (5 active)     │ │
│    │ [completed] (0 completed)                                       │ │
│    │ [failed]    (0 failed)                                          │ │
│    └─────────────────────────────────────────────────────────────────┘ │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            │ Workers Poll Queue
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 6. BULK IMPORT WORKER (5 Workers Concurrently)                         │
│                                                                         │
│  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  │
│  ┃ Worker 1: Processing Chunk 0 (lines 0-5000)                    ┃  │
│  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  │
│    ┌──────────────────────────────────────────────────────────────┐    │
│    │ 6.1. Read CSV Chunk                                          │    │
│    │      • Open file stream                                      │    │
│    │      • Pipe to csv-parse                                     │    │
│    │      • Skip lines until startLine (0)                        │    │
│    │      • Read 5000 lines                                       │    │
│    │      • Parse to objects: [{title, year, ...}, ...]          │    │
│    │      Result: 5000 objects                                    │    │
│    └──────────────────────────────────────────────────────────────┘    │
│                         │                                               │
│                         │ updateProgress(33%)                           │
│                         ▼                                               │
│    ┌──────────────────────────────────────────────────────────────┐    │
│    │ 6.2. Transform Records                                       │    │
│    │      For each record:                                        │    │
│    │      • Trim strings                                          │    │
│    │      • Parse dates (dd-mm-yyyy → Date)                      │    │
│    │      • Convert numbers (parseInt, parseFloat)                │    │
│    │      • Convert CSV IDs to integers:                          │    │
│    │        country_id:  parseInt(row.country_id)                 │    │
│    │        genre_id:    parseInt(row.genre_id)                   │    │
│    │        director_id: parseInt(row.director_id)               │    │
│    │        actor_id:    parseInt(row.actor_id)                  │    │
│    │      • Validate required fields                              │    │
│    │      Result: Clean MovieEtlEntity objects                    │    │
│    └──────────────────────────────────────────────────────────────┘    │
│                         │                                               │
│                         │ updateProgress(66%)                           │
│                         ▼                                               │
│    ┌──────────────────────────────────────────────────────────────┐    │
│    │ 6.3. Bulk Insert (Optimized)                                │    │
│    │      • Max 4000 rows per insert                              │    │
│    │      • Query:                                                │    │
│    │        INSERT INTO movie                                     │    │
│    │          (title, release_year, release_date,                │    │
│    │           country_id, genre_id, director_id, actor_id,      │    │
│    │           budget_usd, us_box_office_usd, ...)               │    │
│    │        VALUES                                                │    │
│    │          ($1, $2, $3, ...), ($4, $5, $6, ...), ...          │    │
│    │        ON CONFLICT DO NOTHING                                │    │
│    │      • Execute in batches if > 4000 rows                    │    │
│    │      Result: X rows inserted                                 │    │
│    └──────────────────────────────────────────────────────────────┘    │
│                         │                                               │
│                         │ updateProgress(100%)                          │
│                         ▼                                               │
│    ┌──────────────────────────────────────────────────────────────┐    │
│    │ 6.4. Update Metrics & Emit Events                           │    │
│    │      • Prometheus:                                           │    │
│    │        - processedRecords.inc(inserted)                      │    │
│    │        - chunkDuration.observe(elapsedSeconds)               │    │
│    │      • WebSocket:                                            │    │
│    │        - emit('progress', {                                  │    │
│    │            percent: 0.5%,  (chunk 1/200)                    │    │
│    │            currentChunk: 1,                                  │    │
│    │            totalChunks: 200,                                 │    │
│    │            inserted: 4998,                                   │    │
│    │            duration: 2.3s                                    │    │
│    │          })                                                   │    │
│    │      • Console Progress Bar:                                 │    │
│    │        📊 [█░░░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0.5% - movies    │    │
│    └──────────────────────────────────────────────────────────────┘    │
│                                                                         │
│  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  │
│  ┃ Worker 2-5: Processing Chunks 1-4 (parallel)                   ┃  │
│  ┃ ... same flow as Worker 1 ...                                  ┃  │
│  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  │
│                                                                         │
│  Queue State After ~2 seconds:                                         │
│    • waiting:   190                                                    │
│    • active:    5                                                      │
│    • completed: 5                                                      │
│    • failed:    0                                                      │
│                                                                         │
│  ... continues until all 200 chunks processed ...                      │
│                                                                         │
│  Final State (~7 minutes later):                                       │
│    • waiting:   0                                                      │
│    • active:    0                                                      │
│    • completed: 200                                                    │
│    • failed:    0                                                      │
│                                                                         │
│  Total Records Inserted: 999,999                                       │
│  Average Chunk Duration: 2.1 seconds                                   │
│  Total Processing Time: 7 minutes 12 seconds                           │
└─────────────────────────────────────────────────────────────────────────┘
```

### Sistema de Colas

```
┌────────────────────────────────────────────────────────────────────────┐
│                         BULLMQ QUEUE SYSTEM                            │
└────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ csv-imports (Main Queue for Bulk Processing)                            │
├──────────────────────────────────────────────────────────────────────────┤
│ Purpose: Process CSV chunks in parallel                                 │
│ Concurrency: 5 workers                                                  │
│ Jobs:                                                                    │
│   • import-genre-chunk      (from POST /csv/import/genres)             │
│   • import-countries-chunk  (from POST /csv/import/countries)          │
│   • import-actors-chunk     (from POST /csv/import/actors)             │
│   • import-directors-chunk  (from POST /csv/import/directors)          │
│   • import-movies-chunk     (from POST /csv/import/movies)             │
│ Worker: BulkImportWorker                                                │
│ Config:                                                                  │
│   • attempts: 3                                                          │
│   • backoff: exponential (2s, 4s, 8s)                                  │
│   • removeOnComplete: 100 (keep last 100)                               │
│   • removeOnFail: false (keep for debugging)                            │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ genre-operations (CRUD operations - Not currently used)                 │
├──────────────────────────────────────────────────────────────────────────┤
│ Purpose: Async CRUD for individual genre operations                     │
│ Concurrency: 5 workers                                                  │
│ Jobs: create, update, delete                                            │
│ Worker: GenreWorker                                                      │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ country-operations (CRUD operations - Not currently used)               │
├──────────────────────────────────────────────────────────────────────────┤
│ Purpose: Async CRUD for individual country operations                   │
│ Concurrency: 5 workers                                                  │
│ Jobs: create, update, delete                                            │
│ Worker: CountryWorker                                                    │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ actor-operations (CRUD operations - Not currently used)                 │
├──────────────────────────────────────────────────────────────────────────┤
│ Purpose: Async CRUD for individual actor operations                     │
│ Concurrency: 5 workers                                                  │
│ Jobs: create, update, delete                                            │
│ Worker: ActorWorker                                                      │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ director-operations (CRUD operations - Not currently used)              │
├──────────────────────────────────────────────────────────────────────────┤
│ Purpose: Async CRUD for individual director operations                  │
│ Concurrency: 5 workers                                                  │
│ Jobs: create, update, delete                                            │
│ Worker: DirectorWorker                                                   │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ movie-operations (CRUD operations - Not currently used)                 │
├──────────────────────────────────────────────────────────────────────────┤
│ Purpose: Async CRUD for individual movie operations                     │
│ Concurrency: 5 workers                                                  │
│ Jobs: create, update, delete                                            │
│ Worker: MovieWorker                                                      │
└──────────────────────────────────────────────────────────────────────────┘

Note: The system is designed with separate queues for CRUD operations,
but currently only uses the csv-imports queue for bulk processing.
CRUD endpoints perform direct database operations (sync reads).
```

---

## 📊 Modelo de Datos

### Diagrama ER

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│     Country     │         │      Genre      │         │    Director     │
├─────────────────┤         ├─────────────────┤         ├─────────────────┤
│ • id (PK)       │         │ • id (PK)       │         │ • id (PK)       │
│ • name (UNIQUE) │         │ • name (ENUM)   │         │ • name (UNIQUE) │
└────────┬────────┘         └────────┬────────┘         └────────┬────────┘
         │                           │                            │
         │ 1                         │ 1                          │ 1
         │                           │                            │
         │                           │                            │
         │ N                         │ N                          │ N
         │                           │                            │
         └──────────┬────────────────┴───────────────┬────────────┘
                    │                                │
                    │                                │
              ┌─────┴──────────┐                     │
              │     Movie      │◄────────────────────┘
              ├────────────────┤
              │ • id (PK)      │
              │ • title        │
              │ • release_year │
              │ • release_date │
              │ • country_id   │◄──── FK to Country
              │ • genre_id     │◄──── FK to Genre
              │ • director_id  │◄──── FK to Director
              │ • actor_id     │◄──── FK to Actor (simplified)
              │ • budget_usd   │
              │ • us_box_office_usd │
              │ • global_box_office_usd │
              │ • opening_day_sales_usd │
              │ • one_week_sales_usd │
              │ • imdb_rating  │
              │ • rotten_tomatoes_score │
              └────────┬───────┘
                       │
                       │ N
                       │
                       │ 1
                       │
              ┌────────┴────────┐
              │     Actor       │
              ├─────────────────┤
              │ • id (PK)       │
              │ • name (UNIQUE) │
              └─────────────────┘

Indexes:
  • idx_movie_title_year (title, release_year)
  • idx_movie_title (title)
  • idx_genre_name (name)
  • idx_country_name (name)
  • idx_actor_name (name)
  • idx_director_name (name)

Note: In the current implementation, movies have a simplified
relationship with actors (one main actor per movie). 
For many-to-many relationships, see ARCHITECTURE_COMPLETE.md
```

### Entidades

#### Genre (8 records)
```typescript
@Entity('genre')
export class Genre {
  id: number              // PK
  name: GenreEnum         // ENUM: Comedy, Drama, Horror, Action, Thriller, Romance, Sci-Fi, Documentary
  movies: Movie[]         // One-to-Many
}
```

#### Country (~240 records)
```typescript
@Entity('country')
export class Country {
  id: number              // PK
  name: string            // UNIQUE, varchar(150)
  movies: Movie[]         // One-to-Many
}
```

#### Actor (~50K records)
```typescript
@Entity('actor')
export class Actor {
  id: number              // PK
  name: string            // UNIQUE, varchar(150)
  movies: Movie[]         // One-to-Many (simplified)
}
```

#### Director (~10K records)
```typescript
@Entity('director')
export class Director {
  id: number              // PK
  name: string            // UNIQUE, varchar(150)
  movies: Movie[]         // One-to-Many
}
```

#### Movie (1M+ records)
```typescript
@Entity('movie')
export class Movie {
  id: number                    // PK
  title: string                 // varchar(255)
  release_year: number          // int
  release_date: Date            // date
  country: Country              // Many-to-One (eager)
  genre: Genre                  // Many-to-One (eager)
  director: Director            // Many-to-One (eager)
  actor: Actor                  // Many-to-One (eager)
  budget_usd: number           // decimal(15,2)
  us_box_office_usd: number    // decimal(15,2)
  global_box_office_usd: number // decimal(15,2)
  opening_day_sales_usd: number // decimal(15,2)
  one_week_sales_usd: number    // decimal(15,2)
  imdb_rating: number           // float
  rotten_tomatoes_score: number // int
}
```

#### MovieEtlEntity (for bulk imports)
```typescript
@Entity('movie')
export class MovieEtlEntity {
  // Same fields as Movie but without TypeORM relations
  // Uses integer IDs directly for maximum insert performance
  country_id: number
  genre_id: number
  director_id: number
  actor_id: number
}
```

**¿Por qué dos entidades Movie?**

El sistema usa **dos entidades diferentes** para optimizar el rendimiento:

- **Movie**: Para operaciones CRUD normales con relaciones TypeORM (`@ManyToOne`)
- **MovieEtlEntity**: Para bulk insert masivo sin relaciones (solo columnas `country_id`, `genre_id`)

**Razón técnica**: TypeORM **no puede hacer bulk insert con relaciones**. Al usar solo IDs enteros, el sistema puede insertar miles de registros por query sin resolver foreign keys, logrando **máxima performance**.

---

## 🚀 Instalación

### Prerequisitos

- **Node.js** >= 18.x
- **PostgreSQL** >= 14.x
- **Redis** >= 6.x
- **npm** o **yarn**

### 1. Clonar el repositorio

```bash
git clone <repo-url>
cd bullmq-csv-nest
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crear archivo `.env` en la raíz del proyecto (copiar desde `env.example`):

```bash
# ===========================================
# CONFIGURACIÓN DE LA APLICACIÓN
# ===========================================
PORT=5415
SCOPE=development
PREFIX=api/v1
VERSION=1.0.0

# ===========================================
# CONFIGURACIÓN DE BASE DE DATOS
# ===========================================
DATABASE_TYPE=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres123
DATABASE_DATABASE=movies_etl_db

# ===========================================
# CONFIGURACIÓN DE REDIS
# ===========================================
REDIS_HOST=localhost
REDIS_PORT=6379

# ===========================================
# CONFIGURACIÓN DE COLAS (BULLMQ)
# ===========================================
QUEUE_CSV_PROCESOR=csv-imports
BULLMQ_ATTEMPTS=3
BULLMQ_DELAY=2000
BULLMQ_REMOVE_ON_COMPLETE=100
BULLMQ_REMOVE_ON_FAIL=false
BULLMQ_BACKOFF_TYPE=exponential

# ===========================================
# CONFIGURACIÓN DE PERFORMANCE
# ===========================================
MAX_ROWS_PER_INSERT=4000
```

### 4. Levantar servicios con Docker

```bash
docker-compose up -d
```

Esto levanta:
- PostgreSQL en puerto 5432
- (Opcional) Redis si lo agregas al docker-compose.yaml

### 5. Instalar y ejecutar Redis

**Linux/Mac:**
```bash
# Instalar Redis
sudo apt-get install redis-server  # Ubuntu/Debian
brew install redis                  # macOS

# Ejecutar Redis
redis-server
```

**Windows:**
```bash
# Descargar desde https://github.com/microsoftarchive/redis/releases
# O usar WSL
```

### 6. Ejecutar la aplicación

```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

La aplicación estará disponible en:
- **API REST**: `http://localhost:5415/api/v1`
- **Swagger**: `http://localhost:5415/docs`
- **Dashboard**: `http://localhost:5415/dashboard`
- **Bull Board**: `http://localhost:3030/admin/queues`
- **Prometheus Metrics**: `http://localhost:3030/metrics`

## 🌐 Nginx Reverse Proxy (Producción)

Para producción, el proyecto incluye **Nginx** como reverse proxy con las siguientes características:

### **Configuración Nginx:**
- ✅ **Rate Limiting**: Protección contra abuso (10 req/s API, 1 req/s uploads)
- ✅ **Upload Optimizado**: Configuración especial para archivos CSV grandes
- ✅ **SSL/TLS**: Soporte para HTTPS (configuración incluida)
- ✅ **Compresión Gzip**: Optimización de transferencia
- ✅ **Headers de Seguridad**: XSS, CSRF, Content-Type protection
- ✅ **Health Checks**: Monitoreo de salud del backend

### **URLs con Nginx:**
```bash
# Desarrollo (sin Nginx)
http://localhost:5415/api/v1

# Producción (con Nginx)
http://localhost:80/api/v1
https://yourdomain.com/api/v1
```

### **Rutas Nginx:**
- **API**: `/api/*` → Backend NestJS
- **Uploads**: `/api/v1/csv/import/*` → Rate limiting especial
- **Bull Board**: `/admin/*` → Interfaz de administración de colas
- **Métricas**: `/metrics` → Prometheus metrics
- **Dashboard**: `/dashboard` → Dashboard en tiempo real
- **Swagger**: `/docs` → Documentación API
- **Health**: `/health` → Health check

### **Comandos Docker con Nginx:**
```bash
# Desarrollo (sin Nginx)
docker-compose up

# Producción (con Nginx)
docker-compose --profile production up -d

# Solo servicios básicos
docker-compose up postgres redis backend
```

### **Configuración SSL (Opcional):**
```bash
# Crear certificados SSL
mkdir ssl
# Colocar certificados en ./ssl/cert.pem y ./ssl/key.pem
# Descomentar sección HTTPS en nginx.conf
```

## 🏗️ Arquitectura Simplificada

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   CSV Upload     │───▶│   NestJS API     │───▶│   BullMQ Queue   │
│   (Multer)       │    │   (Controller)   │    │   (Redis)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                         │
                                                         ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Dashboard      │◀───│   WebSocket     │◀───│   Workers       │
│   (Real-time)    │    │   Gateway       │    │   (5 concurrent)│
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                         │
                                                         ▼
                                                ┌─────────────────┐
                                                │   PostgreSQL    │
                                                │   (Bulk Insert) │
                                                └─────────────────┘
```

---

## ⚙️ Configuración

### Estructura de Archivos

```
src/
├── actors/               # Módulo de actores
│   ├── actors.controller.ts
│   ├── actors.service.ts
│   ├── actors.module.ts
│   ├── dto/
│   │   └── create-actor.dto.ts
│   └── entities/
│       └── actor.entity.ts
├── bullmq/               # Sistema de colas
│   ├── bullmq.module.ts
│   ├── bullmq.provider.ts
│   ├── const/
│   │   ├── bull.const.ts
│   │   └── Job.const.ts
│   ├── enum/
│   │   └── entity.enum.ts
│   ├── interface/
│   │   └── bullmq.interface.ts
│   └── workers/
│       └── bulk-import.worker.ts     # Worker principal
├── common/
│   └── interface/
│       ├── common.interface.ts
│       └── job-response.interface.ts
├── config/               # Configuración
│   ├── app.config.ts
│   ├── config.interface.ts
│   ├── database.config.ts
│   └── env.validation.ts
├── countries/            # Módulo de países
│   ├── countries.controller.ts
│   ├── countries.service.ts
│   ├── countries.module.ts
│   ├── dto/
│   │   └── create-country.dto.ts
│   └── entities/
│       └── country.entity.ts
├── csv/                  # Módulo de importación CSV
│   ├── csv.controller.ts
│   ├── csv.module.ts
│   ├── config/
│   │   └── csv-upload.config.ts
│   ├── interfaces/
│   │   ├── chunk-info.interface.ts
│   │   └── import-progress.interface.ts
│   └── services/
│       ├── csv-reader.service.ts     # Lectura de CSV por chunks
│       └── bulk-import.service.ts     # Coordinación de imports
├── directors/            # Módulo de directores
│   ├── directors.controller.ts
│   ├── directors.service.ts
│   ├── directors.module.ts
│   ├── dto/
│   │   └── create-director.dto.ts
│   └── entities/
│       └── director.entity.ts
├── genre/                # Módulo de géneros
│   ├── genre.controller.ts
│   ├── genre.service.ts
│   ├── genre.module.ts
│   ├── dto/
│   │   └── create-genre.dto.ts
│   ├── entities/
│   │   └── genre.entity.ts
│   └── enum/
│       └── genre.enum.ts
├── metrics/              # Monitoreo
│   ├── metrics.controller.ts
│   ├── monitor.gateway.ts            # WebSocket gateway
│   ├── monitoring.module.ts
│   ├── monitoring.service.ts         # Prometheus
│   └── system.service.ts             # System stats
├── movies/               # Módulo de películas
│   ├── movies.controller.ts
│   ├── movies.service.ts
│   ├── movies.module.ts
│   ├── dto/
│   │   └── create-movie.dto.ts
│   └── entities/
│       ├── movie.entity.ts           # Con relaciones TypeORM
│       └── movie.etl.entity.ts       # Sin relaciones (para ETL)
├── public/
│   └── dashboard/
│       └── index.html                # Dashboard real-time
├── app.module.ts
└── main.ts
```

### Ajustar Performance

#### Tamaño de Chunks
```bash
# En la petición POST (query parameter)
curl -X POST http://localhost:5415/api/v1/csv/import/movies \
  -F "file=@movies.csv" \
  -F "chunkSize=5000"    # Default: 5000 registros por chunk

# Opciones de chunkSize:
# chunkSize=2000   # Chunks pequeños = más jobs pero menos memoria
# chunkSize=5000   # Default (recomendado)
# chunkSize=10000  # Chunks grandes = menos jobs pero más memoria
```

#### Concurrencia de Workers
```typescript
// src/bullmq/workers/bulk-import.worker.ts
new Worker('csv-imports', processorFn, {
  connection,
  concurrency: 5,  // Ajustar según CPU disponible
});
```

#### Connection Pool de PostgreSQL
```typescript
// src/config/database.config.ts
extra: {
  max: 20,  // Máximo conexiones
  min: 5,   // Mínimo conexiones
},
```

---

## 📡 API Endpoints

### Base URL
```
http://localhost:5415/api/v1
```

### 1. Import de CSVs

#### **POST** `/csv/import/genres`
Importa géneros desde un archivo CSV.

**Request:**
```bash
curl -X POST "http://localhost:5415/api/v1/csv/import/genres?chunkSize=5000" \
  -F "file=@genres.csv"
```

**CSV Format:**
```csv
name
Comedy
Drama
Horror
Action
Thriller
Romance
Sci-Fi
Documentary
```

**Response:**
```json
{
  "message": "Importación de genre iniciada",
  "entity": "genre",
  "totalRecords": 8,
  "totalChunks": 1,
  "chunkSize": 5000,
  "queueName": "csv-imports",
  "estimatedTime": "~2 segundos"
}
```

---

#### **POST** `/csv/import/countries`
Importa países desde un archivo CSV.

**Request:**
```bash
curl -X POST "http://localhost:5415/api/v1/csv/import/countries?chunkSize=5000" \
  -F "file=@countries.csv"
```

**CSV Format:**
```csv
name
United States
United Kingdom
France
Germany
...
```

**Response:**
```json
{
  "message": "Importación de countries iniciada",
  "entity": "countries",
  "totalRecords": 240,
  "totalChunks": 1,
  "chunkSize": 5000,
  "queueName": "csv-imports",
  "estimatedTime": "~2 segundos"
}
```

---

#### **POST** `/csv/import/actors`
Importa actores desde un archivo CSV.

**Request:**
```bash
curl -X POST "http://localhost:5415/api/v1/csv/import/actors?chunkSize=5000" \
  -F "file=@actors.csv"
```

**CSV Format:**
```csv
name
Tom Hanks
Leonardo DiCaprio
Meryl Streep
Brad Pitt
...
```

**Response:**
```json
{
  "message": "Importación de actors iniciada",
  "entity": "actors",
  "totalRecords": 50000,
  "totalChunks": 10,
  "chunkSize": 5000,
  "queueName": "csv-imports",
  "estimatedTime": "~20 segundos"
}
```

---

#### **POST** `/csv/import/directors`
Importa directores desde un archivo CSV.

**Request:**
```bash
curl -X POST "http://localhost:5415/api/v1/csv/import/directors?chunkSize=5000" \
  -F "file=@directors.csv"
```

**CSV Format:**
```csv
name
Steven Spielberg
Christopher Nolan
Quentin Tarantino
Martin Scorsese
...
```

**Response:**
```json
{
  "message": "Importación de directors iniciada",
  "entity": "directors",
  "totalRecords": 10000,
  "totalChunks": 2,
  "chunkSize": 5000,
  "queueName": "csv-imports",
  "estimatedTime": "~4 segundos"
}
```

---

#### **POST** `/csv/import/movies`
Importa películas desde un archivo CSV.

**Request:**
```bash
curl -X POST "http://localhost:5415/api/v1/csv/import/movies?chunkSize=5000" \
  -F "file=@movies.csv"
```

**CSV Format:**
```csv
title,release_year,release_date,country_id,genre_id,director_id,actor_id,budget_usd,us_box_office_usd,global_box_office_usd,opening_day_sales_usd,one_week_sales_usd,imdb_rating,rotten_tomatoes_score
The Matrix,1999,31-03-1999,1,8,1,1,63000000.00,171479930.00,465343787.00,27788331.00,70305840.00,8.7,88
Inception,2010,16-07-2010,1,8,2,2,160000000.00,292576195.00,829895144.00,62785337.00,143068873.00,8.8,87
...
```

**Response:**
```json
{
  "message": "Importación de movies iniciada",
  "entity": "movies",
  "totalRecords": 1000000,
  "totalChunks": 200,
  "chunkSize": 5000,
  "queueName": "csv-imports",
  "estimatedTime": "~7 minutos"
}
```

---

#### **GET** `/csv/import/progress/:entity`
Obtiene el progreso de una importación.

**Request:**
```bash
curl http://localhost:5415/api/v1/csv/import/progress/movies
```

**Response:**
```json
{
  "entity": "movies",
  "progress": 45,
  "waiting": 95,
  "active": 5,
  "completed": 90,
  "failed": 0,
  "total": 200,
  "estimatedTimeRemaining": "~3 minutos"
}
```

---

#### **GET** `/csv/queues/stats`
Obtiene estadísticas de todas las colas.

**Request:**
```bash
curl http://localhost:5415/api/v1/csv/queues/stats
```

**Response:**
```json
{
  "name": "csv-imports",
  "waiting": 95,
  "active": 5,
  "completed": 90,
  "failed": 0
}
```

---

### 2. CRUD de Entidades

#### Genres

**GET** `/genre`
```bash
curl http://localhost:5415/api/v1/genre?page=1&limit=10
```

**GET** `/genre/:id`
```bash
curl http://localhost:5415/api/v1/genre/1
```

---

#### Countries

**GET** `/countries`
```bash
curl http://localhost:5415/api/v1/countries?page=1&limit=50
```

**GET** `/countries/:id`
```bash
curl http://localhost:5415/api/v1/countries/1
```

---

#### Actors

**GET** `/actors`
```bash
curl http://localhost:5415/api/v1/actors?page=1&limit=50
```

**GET** `/actors/:id`
```bash
curl http://localhost:5415/api/v1/actors/1
```

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Tom Hanks"
    },
    {
      "id": 2,
      "name": "Leonardo DiCaprio"
    },
    ...
  ],
  "total": 50000,
  "page": 1,
  "limit": 50
}
```

---

#### Directors

**GET** `/directors`
```bash
curl http://localhost:5415/api/v1/directors?page=1&limit=50
```

**GET** `/directors/:id`
```bash
curl http://localhost:5415/api/v1/directors/1
```

---

#### Movies

**GET** `/movies`
```bash
curl "http://localhost:5415/api/v1/movies?page=1&limit=50"
```

**GET** `/movies/:id`
```bash
curl http://localhost:5415/api/v1/movies/1
```

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "The Matrix",
      "release_year": 1999,
      "release_date": "1999-03-31",
      "country": {
        "id": 1,
        "name": "United States"
      },
      "genre": {
        "id": 8,
        "name": "Sci-Fi"
      },
      "director": {
        "id": 1,
        "name": "The Wachowskis"
      },
      "actor": {
        "id": 1,
        "name": "Keanu Reeves"
      },
      "budget_usd": "63000000.00",
      "us_box_office_usd": "171479930.00",
      "global_box_office_usd": "465343787.00",
      "opening_day_sales_usd": "27788331.00",
      "one_week_sales_usd": "70305840.00",
      "imdb_rating": 8.7,
      "rotten_tomatoes_score": 88
    },
    ...
  ],
  "total": 1000000,
  "page": 1,
  "limit": 50
}
```

---

### 3. Monitoreo

#### **GET** `/metrics`
Métricas de Prometheus.

```bash
curl http://localhost:3030/metrics
```

**Response:**
```
# HELP etl_records_processed_total Número total de registros procesados exitosamente
# TYPE etl_records_processed_total counter
etl_records_processed_total 999999

# HELP etl_chunk_duration_seconds Duración del procesamiento de cada chunk
# TYPE etl_chunk_duration_seconds histogram
etl_chunk_duration_seconds_bucket{le="0.5"} 0
etl_chunk_duration_seconds_bucket{le="1"} 0
etl_chunk_duration_seconds_bucket{le="2"} 145
etl_chunk_duration_seconds_bucket{le="5"} 200
etl_chunk_duration_seconds_sum 432.5
etl_chunk_duration_seconds_count 200
```

---

## 🎯 Flujo Completo de Endpoints

### Escenario: Importar 1M de películas

```
PASO 1: Importar Géneros (8 registros)
┌──────────────────────────────────────────────────────────────────┐
│ POST /csv/import/genres                                          │
│ File: genres.csv                                                 │
└────────────────────────┬─────────────────────────────────────────┘
                         │
                         ▼ ~2 segundos
┌────────────────────────────────────────────────────────────────┐
│ ✅ 8 genres insertados                                          │
└────────────────────────────────────────────────────────────────┘

PASO 2: Importar Países (240 registros)
┌──────────────────────────────────────────────────────────────────┐
│ POST /csv/import/countries                                       │
│ File: countries.csv                                              │
└────────────────────────┬─────────────────────────────────────────┘
                         │
                         ▼ ~2 segundos
┌────────────────────────────────────────────────────────────────┐
│ ✅ 240 countries insertados                                     │
└────────────────────────────────────────────────────────────────┘

PASO 3: Importar Directores (10K registros)
┌──────────────────────────────────────────────────────────────────┐
│ POST /csv/import/directors                                       │
│ File: directors.csv                                              │
└────────────────────────┬─────────────────────────────────────────┘
                         │
                         ▼ ~20 segundos
┌────────────────────────────────────────────────────────────────┐
│ ✅ 10,000 directors insertados                                  │
└────────────────────────────────────────────────────────────────┘

PASO 4: Importar Actores (50K registros)
┌──────────────────────────────────────────────────────────────────┐
│ POST /csv/import/actors                                          │
│ File: actors.csv                                                 │
└────────────────────────┬─────────────────────────────────────────┘
                         │
                         ▼ ~1.5 minutos
┌────────────────────────────────────────────────────────────────┐
│ ✅ 50,000 actors insertados                                     │
└────────────────────────────────────────────────────────────────┘

PASO 5: Importar Películas (1M registros)
┌──────────────────────────────────────────────────────────────────┐
│ POST /csv/import/movies                                          │
│ File: movies.csv (1M rows)                                       │
│ chunkSize: 5000                                                  │
└────────────────────────┬─────────────────────────────────────────┘
                         │
                         │ Response (inmediata):
                         │ {
                         │   "totalRecords": 1000000,
                         │   "totalChunks": 200,
                         │   "estimatedTime": "~7 minutos"
                         │ }
                         │
                         ▼ Procesamiento en background
┌────────────────────────────────────────────────────────────────┐
│ Monitoreo en tiempo real:                                       │
│                                                                  │
│ GET /csv/import/progress/movies                                │
│ {                                                                │
│   "progress": 25,      (25% completado)                        │
│   "waiting": 145,                                               │
│   "active": 5,                                                  │
│   "completed": 50,                                              │
│   "total": 200                                                  │
│ }                                                                │
│                                                                  │
│ Dashboard en vivo:                                              │
│ 📊 [███████░░░░░░░░░░░░░░░░░░░░░] 25% - movies                 │
│ RPS: 2,380.5                                                    │
│ Insertados: 4,998                                               │
│ Duración chunk: 2.1s                                            │
│ Tiempo restante: 5m 15s                                         │
└────────────────────────────────────────────────────────────────┘
                         │
                         ▼ ~7 minutos después
┌────────────────────────────────────────────────────────────────┐
│ ✅ 1,000,000 movies insertados                                  │
│ 📊 Dashboard muestra: 100% completado                           │
│ 🎉 Hora de finalización: 14:23:45                               │
└────────────────────────────────────────────────────────────────┘

PASO 6: Consultar Datos
┌──────────────────────────────────────────────────────────────────┐
│ GET /movies?page=1&limit=50                                      │
│                                                                  │
│ Response: 50 películas con todas sus relaciones cargadas        │
│ (Country, Genre, Director, Actor)                               │
│                                                                  │
│ Tiempo de respuesta: ~150ms                                     │
└────────────────────────────────────────────────────────────────┘

TOTAL: ~9 minutos para importar 1,060,248 registros
```

---

## 📊 Monitoreo y Métricas

### Dashboard en Tiempo Real

Acceder a `http://localhost:5415/dashboard`

**Características:**
- **Progreso en tiempo real**: Barra de progreso actualizada vía WebSocket
- **Métricas de sistema**: CPU, RAM, Load Average, Disk I/O
- **RPS (Registros por segundo)**: Throughput en tiempo real
- **Charts interactivos**: Chart.js para visualización
- **ETA**: Tiempo estimado de finalización
- **Hora de finalización**: Hora exacta cuando terminará el procesamiento

**Capturas:**
```
┌────────────────────────────────────────────────────────────────┐
│ 📦 ETL Dashboard — BullMQ / Nest                               │
├────────────────────────────────────────────────────────────────┤
│ Progreso: 45%      Insertados: 4,998                          │
│ [█████████████░░░░░░░░░░░░░░░░░] 90/200 chunks                │
│                                                                 │
│ RPS: 2,380.5       Duración Chunk: 2.1s                       │
│ Tiempo restante: 3m 15s                                       │
│ Finaliza aprox.: 14:23:45                                     │
├────────────────────────────────────────────────────────────────┤
│ 📈 Registros/seg (RPS)                                         │
│ [Chart showing RPS over time]                                  │
│                                                                 │
│ 🧠 CPU % y RAM                                                 │
│ [Chart showing CPU and RAM usage]                              │
│                                                                 │
│ 📉 Load Average                                                │
│ [Chart showing system load]                                    │
│                                                                 │
│ 💾 Disco (MB/s)                                                │
│ [Chart showing disk I/O]                                       │
└────────────────────────────────────────────────────────────────┘
```

### Bull Board

Acceder a `http://localhost:3030/admin/queues`

**Características:**
- Ver todas las colas activas
- Monitorear jobs (waiting, active, completed, failed)
- Ver detalles de cada job (data, progress, logs)
- Reintentar jobs fallidos
- Limpiar jobs antiguos
- Pausar/reanudar colas
- Ver stack traces de errores

### Prometheus Metrics

Acceder a `http://localhost:3030/metrics`

**Métricas disponibles:**
- `etl_records_processed_total`: Total de registros procesados
- `etl_chunk_duration_seconds`: Duración de procesamiento de chunks
- `nodejs_*`: Métricas por defecto de Node.js (CPU, RAM, GC, etc.)

**Integración con Grafana:**
```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'bullmq-csv-nest'
    static_configs:
      - targets: ['localhost:3030']
```

### Console Progress Bar

En la consola del servidor verás:
```
✅ BullMQ Queue inicializada (csv-imports)
✅ Bulk Import Worker iniciado (escuchando: csv-imports)
✅ Procesamiento directo de IDs (sin validación FK)

📂 Iniciando importación masiva de movies...
📁 Archivo: /app/uploads/1234567890-movies.csv
📦 Tamaño de chunk: 5000
📊 Total de registros: 1,000,000
📦 Total de chunks: 200

📊 [█████████████░░░░░░░░░░░░░░░░░] 45% - movies
```

---

## ⚡ Performance

### Benchmarks

| Operación | Registros | Tiempo | RPS | Configuración |
|-----------|-----------|--------|-----|---------------|
| Genre Import | 8 | 2s | 4 | chunk:5K, conc:5 |
| Country Import | 240 | 2s | 120 | chunk:5K, conc:5 |
| Actor Import | 50,000 | 90s | 555 | chunk:5K, conc:5 |
| Director Import | 10,000 | 20s | 500 | chunk:5K, conc:5 |
| Movie Import | 1,000,000 | 7m | 2,380 | chunk:5K, conc:5 |

### Optimizaciones Implementadas

1. **Procesamiento por Chunks**
   - Evita cargar archivo completo en memoria
   - Divide trabajo en unidades manejables
   - Permite procesamiento paralelo

2. **Procesamiento Directo de IDs**
   - Convierte IDs del CSV directamente a enteros
   - No valida foreign keys (asume que existen)
   - Procesamiento rápido sin consultas adicionales

3. **Bulk Inserts**
   - Hasta 4000 rows por query
   - ON CONFLICT DO NOTHING para idempotencia
   - Sin transacciones manuales (autocommit)

4. **Connection Pool**
   - 20 conexiones máximas
   - 5 conexiones mínimas
   - Reutilización eficiente

5. **Índices de Base de Datos**
   - idx_movie_title_year
   - idx_movie_title
   - idx_genre_name, idx_country_name
   - idx_actor_name, idx_director_name

6. **Workers Concurrentes**
   - 5 workers en paralelo por defecto
   - Ajustable según CPU disponible

### Métricas Típicas

```
Sistema: Intel i7-10700K, 32GB RAM, SSD NVMe
PostgreSQL: 14.x con default config
Redis: 7.x

Import de 1M movies:
• Tiempo total: 7m 12s
• RPS promedio: 2,315
• CPU promedio: 45%
• RAM promedio: 850 MB
• Chunks procesados: 200
• Duración promedio por chunk: 2.16s
• Jobs fallidos: 0
```

---

## 🔍 Calidad de Código

### SonarQube Analysis

El proyecto está configurado para análisis de calidad de código con **SonarQube**:

```bash
# Ejecutar análisis de SonarQube
npm run sonar
```

**Métricas evaluadas:**
- ✅ **Cobertura de código** (target: >80%)
- ✅ **Duplicación de código** (target: <3%)
- ✅ **Complejidad ciclomática** (target: <10)
- ✅ **Mantenibilidad** (rating A)
- ✅ **Confiabilidad** (rating A)
- ✅ **Seguridad** (rating A)
- ✅ **Code smells** y **bugs** detectados
- ✅ **Vulnerabilidades** de seguridad

**Configuración SonarQube:**
```properties
# sonar-project.properties
sonar.projectKey=bullmq-csv-nest
sonar.projectName=BullMQ CSV NestJS ETL System
sonar.projectVersion=1.0.0
sonar.sources=src
sonar.tests=test
sonar.exclusions=**/node_modules/**,**/dist/**,**/*.spec.ts
sonar.typescript.lcov.reportPaths=coverage/lcov.info
```

**Integración CI/CD:**
- Análisis automático en cada push
- Reportes de calidad en Pull Requests
- Badges de calidad en README
- Notificaciones de degradación de calidad

---
## 🔧 Troubleshooting

### Problema: Jobs no se procesan

**Solución:**
```bash
# Verificar que Redis está corriendo
redis-cli ping
# Debe responder: PONG

# Verificar que los workers están iniciados
# Deberías ver en consola:
# ✅ Bulk Import Worker iniciado (escuchando: csv-imports)
```

### Problema: Out of Memory

**Solución:**
```typescript
// Reducir chunk size
?chunkSize=2000  // En lugar de 5000

// Reducir concurrencia
concurrency: 2  // En lugar de 5
```

### Problema: DB Connection Pool exhausted

**Solución:**
```typescript
// Aumentar connection pool
extra: {
  max: 30,  // Aumentar de 20 a 30
  min: 10,
},
```

### Problema: Redis memory full

**Solución:**
```bash
# Limpiar jobs completados
curl http://localhost:5415/api/v1/csv/queues/clean

# O configurar auto-cleanup
removeOnComplete: true,  // En job options
```

---

## 🤝 Contribución

1. Fork el proyecto
2. Crear feature branch (`git checkout -b feature/amazing-feature`)
3. Commit cambios (`git commit -m 'Add amazing feature'`)
4. Push a branch (`git push origin feature/amazing-feature`)
5. Abrir Pull Request

---

## 📄 Licencia

Este proyecto es **UNLICENSED** (privado).

---

## 👥 Autor

Proyecto de demostración de procesamiento ETL masivo con NestJS, BullMQ y PostgreSQL.

---

## 🔧 URLs de Acceso

### **Desarrollo (Sin Nginx)**
- **API REST**: `http://localhost:5415/api/v1`
- **Swagger**: `http://localhost:5415/docs`
- **Dashboard**: `http://localhost:5415/dashboard`
- **Bull Board**: `http://localhost:3030/admin/queues`
- **Prometheus Metrics**: `http://localhost:3030/metrics`

### **Producción (Con Nginx)**
- **API REST**: `http://localhost:80/api/v1` o `https://yourdomain.com/api/v1`
- **Swagger**: `http://localhost:80/docs` o `https://yourdomain.com/docs`
- **Dashboard**: `http://localhost:80/dashboard` o `https://yourdomain.com/dashboard`
- **Bull Board**: `http://localhost:80/admin/` o `https://yourdomain.com/admin/`
- **Prometheus Metrics**: `http://localhost:80/metrics` o `https://yourdomain.com/metrics`
- **Health Check**: `http://localhost:80/health` o `https://yourdomain.com/health`

### **Comandos Docker**
```bash
# Desarrollo
docker-compose up

# Producción con Nginx
docker-compose --profile production up -d

# Solo servicios básicos
docker-compose up postgres redis backend
```