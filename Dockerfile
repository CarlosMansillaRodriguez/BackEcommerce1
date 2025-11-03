# ---- Etapa 1: Build ----
FROM node:20-bullseye AS builder

# Crear directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm install --frozen-lockfile

# Copiar todo el proyecto
COPY . .

# Compilar TypeScript
RUN npm run build

# ---- Etapa 2: Runtime ----
FROM node:20-bullseye

# Instalar PostgreSQL 17 client
RUN apt-get update && \
    apt-get install -y wget gnupg lsb-release && \
    wget -qO- https://www.postgresql.org/media/keys/ACCC4CF8.asc | apt-key add - && \
    echo "deb http://apt.postgresql.org/pub/repos/apt bullseye-pgdg main" > /etc/apt/sources.list.d/pgdg.list && \
    apt-get update && \
    apt-get install -y postgresql-client-17 && \
    rm -rf /var/lib/apt/lists/*

# Crear directorio de trabajo
WORKDIR /app

# Copiar solo los archivos necesarios desde builder
COPY package*.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# Copiar carpeta public
COPY --from=builder /app/public ./public

# Crear carpeta para backups
RUN mkdir -p /app/backups

# Comando para iniciar la app
CMD ["node", "dist/main.js"]
