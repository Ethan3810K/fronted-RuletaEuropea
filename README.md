# Template API Node.js con Express

Este es un template base para crear APIs REST usando Node.js y Express. Proporciona una estructura mínima y funcional para comenzar a desarrollar tu propia API con endpoints personalizados.

## Tabla de Contenidos

-   [Características](#características)
-   [Estructura del Proyecto](#estructura-del-proyecto)
-   [Cómo usar este template](#cómo-usar-este-template)
-   [Instalación y Configuración](#instalación-y-configuración)
-   [Uso](#uso)
-   [Desarrollo](#desarrollo)
-   [Endpoints Disponibles](#endpoints-disponibles)

## Características

-   **API REST**: Servidor Express.js configurado y listo para usar
-   **Estructura Modular**: Sistema de rutas organizadas en módulos separados
-   **Endpoint de Ejemplo**: Incluye un endpoint `heartbeat` para verificar funcionamiento
-   **Configuración Mínima**: Setup básico sin dependencias innecesarias
-   **Fácil Extensión**: Estructura preparada para agregar nuevos endpoints

## Estructura del Proyecto

```
├── routes/                   # Módulos de rutas de la API
│   ├── index.js              # Archivo principal de rutas
│   ├── heartbeat.js          # Endpoint de ejemplo
│   └── ...                   # Tus nuevos endpoints aquí
├── server.js                 # Servidor principal Express
├── package.json              # Dependencias y scripts del proyecto
└── README.md                 # Documentación del proyecto
```

## Cómo usar este template

### Opción 1: Usar como template en GitHub (Recomendado)

1. **Crear repositorio desde template**:
   - Haz clic en el botón verde "Use this template"
   - Selecciona "Create a new repository"
   - Configura el nombre y descripción de tu nuevo repositorio
   - Haz clic en "Create repository from template"

2. **Clonar tu nuevo repositorio**:
   ```bash
   git clone git@github.com:tu-usuario/tu-nuevo-repo.git
   cd tu-nuevo-repo
   ```

### Opción 2: Fork y clonación manual

1. **Fork este repositorio** desde GitHub

2. **Clonar tu fork**:
   ```bash
   git clone git@github.com:tu-usuario/nombre-del-fork.git
   cd nombre-del-fork
   ```

### Opción 3: Descarga directa

1. **Descargar el código**:
   ```bash
   git clone git@github.com:ptoledo-teaching/activity-requests-001.git mi-nueva-api
   cd mi-nueva-api
   rm -rf .git
   git init
   git remote add origin git@github.com:tu-usuario/tu-nuevo-repo.git
   ```

## Instalación y Configuración

### Pre-requisitos

-   **Node.js** (versión 16 o superior)
-   **npm** (viene incluido con Node.js)
-   **Acceso a GitHub mediante SSH configurado**

### Pasos de instalación

1. **Instalar dependencias**:

    Este repositorio está configurado como un proyecto Node.js estándar. En este contexto, el archivo `package.json` define las dependencias necesarias, osea, los módulos que el proyecto requiere para funcionar correctamente. Para instalar estas dependencias, debes ejecutar el siguiente comando en la terminal, ubicado en la raíz del proyecto:
   ```bash
   npm install
   ```

2. **Verificar instalación**:

    Un proyecto node puede contener scripts definidos en el archivo `package.json` para facilitar tareas comunes. En este caso, el script `start` está configurado para iniciar el servidor Express. Dado que este proyecto ya incluye este script, que ya has instalado las dependencias, y que el proyecto por omisión está listo para ejecutarse, puedes iniciar el servidor con:
   ```bash
   npm start
   ```

3. **Probar la API**:
    - El servidor se ejecutará en el puerto **3001** de la máquina remota.
    - Obtén la IP pública o el nombre de host del servidor remoto.
    - Abre [Postman](https://www.postman.com/) en tu máquina local.
    - Crea una nueva petición `GET` con la URL:  
      `http://<IP-o-host-remoto>:3001/api/heartbeat`
    - Haz clic en "Send" y verifica que recibes una respuesta exitosa.

## Uso

### Iniciar el servidor

```bash
npm start
```

El servidor se iniciará en el puerto **3001** y estará disponible en `http://localhost:3001`.

### Estructura de URLs

Todas las rutas de la API están bajo el prefijo `/api`:

-   Base URL: `http://localhost:3001/api`
-   Ejemplo: `http://localhost:3001/api/heartbeat`

## Desarrollo

### Agregar nuevos endpoints

> ⚠️ Todos los siguientes pasos consideran que se creará una nueva ruta llamada **mi-nueva-ruta**. Esto puede ser modificado de acuerdo al nombre que desees. Eso si, el nombre debe respetar las convenciones de nombres de archivos en JavaScript (sin espacios, sin caracteres especiales, etc.).

1. **Crear archivo de ruta**:
    - En el directorio routes crea un nuevo archivo llamado `mi-nueva-ruta.js`

2. **Definir el endpoint**:
   ```javascript
   // routes/mi-nueva-ruta.js
   module.exports = function (router) {
       router.get('/mi-endpoint', (req, res) => {
           res.json({
               mensaje: 'Mi nuevo endpoint funciona!'
           });
       });

       router.post('/mi-endpoint', (req, res) => {
           const data = req.body;
           res.json({
               mensaje: 'Datos recibidos',
               datos: data
           });
       });
   };
   ```

3. **Registrar en el router principal**:
   ```javascript
   // routes/index.js
   const express = require("express");
   const router = express.Router();

   require("./heartbeat")(router);
   require("./mi-nueva-ruta")(router);  // Agregar esta línea

   module.exports = router;
   ```

### Estructura de módulos de rutas

Cada archivo en `routes/` debe exportar una función que recibe el router de Express:

```javascript
module.exports = function (router) {
    // Definir rutas aquí
    router.get('/ruta', handler);
    router.post('/ruta', handler);
    // etc.
};
```

## Endpoints Disponibles

### GET /api/heartbeat

**Descripción**: Endpoint de prueba para verificar que la API está funcionando.

**URL**: `http://localhost:3001/api/heartbeat`

**Método**: `GET`

**Respuesta exitosa**:
```json
{
    "mensaje": "I am alive!!"
}
```

**Código de estado**: `200 OK`

### Endpoints no encontrados

Para cualquier ruta no definida, la API retornará:

**Código de estado**: `404 Not Found`

**Respuesta**:
```json
{
    "error": "Ruta no encontrada"
}
```