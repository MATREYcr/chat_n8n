# 🚀 Desplegar SabbatChat en Servidor

Guía rápida para correr tu proyecto completo en un servidor usando Docker Compose.

---

## 📋 Requisitos del Servidor

- Ubuntu/Debian (o cualquier Linux)
- Docker instalado
- Docker Compose instalado
- Puertos 3000, 5000, 5432 disponibles

---

## 🔧 Instalación de Docker (si no lo tienes)

```bash
# Actualizar sistema
sudo apt update
sudo apt upgrade -y

# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Instalar Docker Compose
sudo apt install docker-compose -y

# Verificar instalación
docker --version
docker-compose --version
```

---

## 📦 Subir tu Proyecto al Servidor

### Opción 1: Git (Recomendado)

```bash
# En el servidor
cd /home/tu-usuario
git clone https://github.com/Jhosban/mi-grupo-ja.git
cd mi-grupo-ja
```

### Opción 2: SCP/SFTP

```bash
# Desde tu PC local
scp -r chat_n8n usuario@tu-servidor:/home/usuario/
```

---

## ⚙️ Configuración

### 1. Crear archivo `.env`

```bash
# En el servidor, dentro de la carpeta del proyecto
nano .env
```

Copia esto y reemplaza con tus valores:

```bash
# Base de Datos
DATABASE_URL="postgresql://postgres:tu_password_seguro@db:5432/chatpdf"

# App
NEXT_PUBLIC_APP_NAME="SabbatChat"
NEXT_PUBLIC_ACTIVE_BACKEND="python"

# Python Backend
NEXT_PUBLIC_PYTHON_API_URL="http://localhost:5000"
OPEN_AI_API_KEY="tu-api-key-de-openai"

# n8n (opcional)
N8N_BASE_URL="http://localhost:5678"
N8N_WEBHOOK_PATH="/webhook/rag-chat"

# NextAuth
NEXTAUTH_URL="http://tu-ip-servidor:3000"
NEXTAUTH_SECRET="genera-un-secret-random-aqui"

# PostgreSQL
POSTGRES_USER="postgres"
POSTGRES_PASSWORD="tu_password_seguro"
POSTGRES_DB="chatpdf"
```

**Guardar:** `Ctrl + O`, `Enter`, `Ctrl + X`

### 2. Generar Secret para NextAuth

```bash
openssl rand -base64 32
# Copia el resultado y ponlo en NEXTAUTH_SECRET
```

---

## 🚀 Levantar el Proyecto

### Iniciar todos los servicios

```bash
# Construir e iniciar
docker-compose up -d

# Ver que todo esté corriendo
docker-compose ps
```

Deberías ver algo así:
```
NAME                 STATUS              PORTS
sabbatchat-frontend  Up 2 minutes        0.0.0.0:3000->3000/tcp
sabbatchat-backend   Up 2 minutes        0.0.0.0:5000->5000/tcp
sabbatchat-db        Up 2 minutes        0.0.0.0:5432->5432/tcp
```

### Ver los logs

```bash
# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs solo del frontend
docker-compose logs -f frontend

# Ver logs solo del backend
docker-compose logs -f backend
```

---

## ✅ Verificar que Funciona

### 1. Aplicar migraciones de base de datos

```bash
docker-compose exec frontend npx prisma migrate deploy
```

### 2. Acceder a la aplicación

Abre tu navegador:
```
http://tu-ip-servidor:3000
```

O si estás en el mismo servidor:
```
http://localhost:3000
```

---

## 🛠️ Comandos Útiles

### Gestión básica

```bash
# Iniciar servicios
docker-compose start

# Detener servicios (sin borrar datos)
docker-compose stop

# Reiniciar servicios
docker-compose restart

# Detener y eliminar contenedores
docker-compose down

# Ver estado
docker-compose ps

# Ver uso de recursos
docker stats
```

### Ver logs

```bash
# Todos los logs en tiempo real
docker-compose logs -f

# Solo últimas 100 líneas
docker-compose logs --tail=100

# Solo un servicio específico
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f db
```

### Acceder a un contenedor

```bash
# Entrar al frontend
docker-compose exec frontend sh

# Entrar al backend
docker-compose exec backend sh

# Entrar a PostgreSQL
docker-compose exec db psql -U postgres -d chatpdf
```

### Backups

```bash
# Backup de la base de datos
docker-compose exec db pg_dump -U postgres chatpdf > backup_$(date +%Y%m%d).sql

# Restaurar backup
cat backup_20241019.sql | docker-compose exec -T db psql -U postgres chatpdf

# Backup de PDFs
docker cp sabbatchat-backend:/app/pdf_files ./backup_pdfs

# Backup de ChromaDB
docker cp sabbatchat-backend:/app/chroma_db ./backup_chroma
```

---

## 🔥 Problemas Comunes

### 1. Puerto 3000 ocupado

```bash
# Ver qué está usando el puerto
sudo lsof -i :3000

# Matar el proceso
sudo kill -9 PID

# O cambiar el puerto en docker-compose.yml
ports:
  - "8080:3000"  # Ahora usarás puerto 8080
```

### 2. Error de conexión a base de datos

```bash
# Ver logs de PostgreSQL
docker-compose logs db

# Reiniciar solo la base de datos
docker-compose restart db

# Verificar que el password en .env coincida
```

### 3. Frontend no se conecta al backend

```bash
# Verificar que el backend esté corriendo
docker-compose ps backend

# Ver logs del backend
docker-compose logs backend

# Verificar la variable NEXT_PUBLIC_PYTHON_API_URL en .env
# Debe ser: http://localhost:5000
```

### 4. Error "Cannot find module" en frontend

```bash
# Reconstruir el frontend
docker-compose build frontend
docker-compose up -d frontend
```

### 5. Prisma no encuentra la base de datos

```bash
# Aplicar migraciones nuevamente
docker-compose exec frontend npx prisma migrate deploy

# Generar cliente de Prisma
docker-compose exec frontend npx prisma generate
```

---

## 🌍 Exponer al Internet (Producción)

### Con un dominio (Recomendado)

1. **Apuntar tu dominio al servidor:**
   - Crear registro A en tu DNS apuntando a la IP del servidor

2. **Instalar Nginx:**

```bash
sudo apt install nginx -y
```

3. **Configurar Nginx:**

```bash
sudo nano /etc/nginx/sites-available/sabbatchat
```

Pegar esto:

```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

4. **Activar configuración:**

```bash
sudo ln -s /etc/nginx/sites-available/sabbatchat /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

5. **Instalar SSL (HTTPS gratis con Let's Encrypt):**

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d tu-dominio.com
```

6. **Actualizar .env:**

```bash
NEXTAUTH_URL="https://tu-dominio.com"
```

7. **Reiniciar servicios:**

```bash
docker-compose restart
```

---

## 🔄 Actualizar el Proyecto

```bash
# Detener servicios
docker-compose down

# Obtener últimos cambios
git pull

# Reconstruir imágenes
docker-compose build

# Levantar servicios
docker-compose up -d

# Aplicar migraciones si hay
docker-compose exec frontend npx prisma migrate deploy
```

---

## 📊 Monitoreo

### Ver uso de recursos

```bash
# Uso en tiempo real
docker stats

# Espacio usado por Docker
docker system df

# Ver volúmenes
docker volume ls
```

### Logs persistentes

```bash
# Guardar logs en archivo
docker-compose logs > logs_$(date +%Y%m%d).txt

# Ver solo errores
docker-compose logs | grep -i error
```

---

## 🛑 Detener Todo

```bash
# Detener sin borrar datos
docker-compose stop

# Detener y eliminar contenedores (datos se mantienen)
docker-compose down

# Detener y eliminar TODO (incluyendo volúmenes)
docker-compose down -v  # ⚠️ CUIDADO: Borra la base de datos
```

---

## 📞 Checklist de Despliegue

- [ ] Docker y Docker Compose instalados
- [ ] Proyecto clonado/copiado al servidor
- [ ] Archivo `.env` creado y configurado
- [ ] Puerto 3000 disponible
- [ ] API key de OpenAI configurada
- [ ] `docker-compose up -d` ejecutado
- [ ] Servicios corriendo (`docker-compose ps`)
- [ ] Migraciones aplicadas (`prisma migrate deploy`)
- [ ] Aplicación accesible en http://IP:3000
- [ ] Logs verificados sin errores

---

## 💡 Tips

1. **Usa `screen` o `tmux`** para mantener sesiones activas:
   ```bash
   # Instalar screen
   sudo apt install screen
   
   # Crear sesión
   screen -S sabbatchat
   
   # Desconectarse: Ctrl+A, luego D
   # Reconectar: screen -r sabbatchat
   ```

2. **Auto-inicio al reiniciar servidor:**
   ```bash
   # Crear servicio systemd
   sudo nano /etc/systemd/system/sabbatchat.service
   ```
   
   ```ini
   [Unit]
   Description=SabbatChat
   Requires=docker.service
   After=docker.service

   [Service]
   Type=oneshot
   RemainAfterExit=yes
   WorkingDirectory=/home/usuario/mi-grupo-ja
   ExecStart=/usr/bin/docker-compose up -d
   ExecStop=/usr/bin/docker-compose down

   [Install]
   WantedBy=multi-user.target
   ```
   
   ```bash
   sudo systemctl enable sabbatchat
   sudo systemctl start sabbatchat
   ```

3. **Firewall:**
   ```bash
   # Abrir puertos necesarios
   sudo ufw allow 3000/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```

---

**¡Listo! Tu SabbatChat debería estar corriendo en tu servidor 🚀**

Para soporte: https://github.com/Jhosban/mi-grupo-ja/issues
