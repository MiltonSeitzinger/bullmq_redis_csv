# ===========================================
# BullMQ CSV NestJS - Dockerfile
# ===========================================

# Multi-stage build para optimizar el tamaño de la imagen
FROM node:18-alpine AS base

# Instalar dependencias del sistema
RUN apk add --no-cache \
    dumb-init \
    curl \
    && addgroup -g 1001 -S nodejs \
    && adduser -S nestjs -u 1001

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY tsconfig*.json ./

# ===========================================
# STAGE 1: Dependencies
# ===========================================
FROM base AS dependencies

# Instalar todas las dependencias (dev + prod)
RUN npm ci --only=production && npm cache clean --force

# ===========================================
# STAGE 2: Build
# ===========================================
FROM base AS build

# Instalar dependencias de desarrollo
RUN npm ci

# Copiar código fuente
COPY src/ ./src/
COPY nest-cli.json ./

# Compilar la aplicación
RUN npm run build

# ===========================================
# STAGE 3: Production
# ===========================================
FROM base AS production

# Variables de entorno
ENV NODE_ENV=production
ENV PORT=5415

# Crear directorios necesarios
RUN mkdir -p /app/uploads /app/logs && \
    chown -R nestjs:nodejs /app

# Copiar dependencias de producción
COPY --from=dependencies --chown=nestjs:nodejs /app/node_modules ./node_modules

# Copiar aplicación compilada
COPY --from=build --chown=nestjs:nodejs /app/dist ./dist

# Copiar archivos de configuración
COPY --chown=nestjs:nodejs package*.json ./

# Cambiar al usuario no-root
USER nestjs

# Exponer puerto
EXPOSE 5415 3030

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:5415/api/v1/health || exit 1

# Comando de inicio
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]
