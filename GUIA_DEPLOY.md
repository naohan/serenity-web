# 🚀 Guía de Despliegue del Frontend - Serenity Web

## Opciones de Hosting Recomendadas

### 1. **Vercel** (⭐ Recomendado para Next.js)

Vercel es la plataforma oficial de Next.js y la más fácil de usar.

#### Pasos:

1. **Crear cuenta en Vercel:**
   - Ve a [vercel.com](https://vercel.com)
   - Regístrate con GitHub, GitLab o Bitbucket

2. **Conectar repositorio:**
   - Haz push de tu código a GitHub/GitLab
   - En Vercel, haz clic en "New Project"
   - Conecta tu repositorio

3. **Configurar variables de entorno:**
   - En la configuración del proyecto, ve a "Environment Variables"
   - Agrega:
     ```
     NEXT_PUBLIC_API_BASE_URL=https://serenity-9svt.onrender.com/api
     ```

4. **Desplegar:**
   - Vercel detecta automáticamente Next.js
   - Haz clic en "Deploy"
   - ¡Listo! Tu app estará en `https://tu-proyecto.vercel.app`

#### Ventajas:
- ✅ Gratis para proyectos personales
- ✅ Despliegue automático en cada push
- ✅ SSL/HTTPS automático
- ✅ Optimizado para Next.js
- ✅ CDN global

---

### 2. **Render** (Mismo proveedor que tu backend)

Ya estás usando Render para el backend, puedes usar el mismo para el frontend.

#### Pasos:

1. **Crear cuenta en Render:**
   - Ve a [render.com](https://render.com)
   - Regístrate con GitHub

2. **Crear nuevo Web Service:**
   - Haz clic en "New +" → "Web Service"
   - Conecta tu repositorio

3. **Configuración:**
   ```
   Name: serenity-web
   Environment: Node
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

4. **Variables de entorno:**
   - Agrega en "Environment":
     ```
     NEXT_PUBLIC_API_BASE_URL=https://serenity-9svt.onrender.com/api
     NODE_ENV=production
     ```

5. **Desplegar:**
   - Haz clic en "Create Web Service"
   - Render construirá y desplegará automáticamente

#### Ventajas:
- ✅ Mismo proveedor que tu backend
- ✅ Gratis (con limitaciones)
- ✅ SSL/HTTPS automático
- ✅ Despliegue automático

---

### 3. **Netlify**

Otra opción popular y fácil de usar.

#### Pasos:

1. **Crear cuenta en Netlify:**
   - Ve a [netlify.com](https://netlify.com)
   - Regístrate con GitHub

2. **Conectar repositorio:**
   - "Add new site" → "Import an existing project"
   - Conecta tu repositorio

3. **Configuración de build:**
   ```
   Build command: npm run build
   Publish directory: .next
   ```

4. **Variables de entorno:**
   - Site settings → Environment variables
   - Agrega:
     ```
     NEXT_PUBLIC_API_BASE_URL=https://serenity-9svt.onrender.com/api
     ```

5. **Desplegar:**
   - Netlify construirá y desplegará automáticamente

---

## Preparación del Proyecto

### 1. Verificar que el proyecto esté listo:

```bash
cd serenity-web
npm run build
```

Si el build es exitoso, estás listo para desplegar.

### 2. Crear archivo `.env.production` (opcional):

```env
NEXT_PUBLIC_API_BASE_URL=https://serenity-9svt.onrender.com/api
```

### 3. Verificar `package.json`:

Asegúrate de que tenga los scripts necesarios:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

---

## Configuración de CORS en el Backend

**IMPORTANTE**: Asegúrate de que tu backend en Render permita requests desde tu dominio frontend.

En `serenity/serenity/Program.cs`, verifica que CORS esté configurado:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()  // En producción, especifica tu dominio
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});
```

Para producción, es mejor especificar el dominio:

```csharp
policy.WithOrigins("https://tu-frontend.vercel.app", "https://tu-frontend.onrender.com")
      .AllowAnyMethod()
      .AllowAnyHeader();
```

---

## Comparación Rápida

| Plataforma | Gratis | Fácil | Next.js Optimizado | Recomendado |
|------------|--------|-------|-------------------|-------------|
| **Vercel** | ✅ Sí | ⭐⭐⭐⭐⭐ | ✅ Sí | ⭐⭐⭐⭐⭐ |
| **Render** | ✅ Sí | ⭐⭐⭐⭐ | ⚠️ Requiere config | ⭐⭐⭐⭐ |
| **Netlify** | ✅ Sí | ⭐⭐⭐⭐ | ✅ Sí | ⭐⭐⭐⭐ |

---

## Recomendación Final

**Para Next.js, Vercel es la mejor opción** porque:
- Está diseñado específicamente para Next.js
- Configuración automática
- Mejor rendimiento
- Despliegue más rápido

**Si prefieres usar el mismo proveedor que tu backend**, Render es una buena opción.

---

## Pasos Rápidos con Vercel (Recomendado)

1. **Instalar Vercel CLI (opcional):**
   ```bash
   npm i -g vercel
   ```

2. **Desplegar desde terminal:**
   ```bash
   cd serenity-web
   vercel
   ```

3. **O desde la web:**
   - Ve a vercel.com
   - Conecta tu repositorio
   - Agrega variable de entorno
   - Deploy

---

## Troubleshooting

### Error: "Failed to fetch"
- Verifica que la URL del backend sea correcta
- Verifica CORS en el backend
- Verifica que el backend esté corriendo

### Error: "Build failed"
- Ejecuta `npm run build` localmente para ver errores
- Verifica que todas las dependencias estén en `package.json`

### Variables de entorno no funcionan
- Asegúrate de que empiecen con `NEXT_PUBLIC_`
- Reinicia el build después de agregar variables

---

**¿Necesitas ayuda con algún paso específico?** Puedo ayudarte a configurar cualquiera de estas plataformas.

