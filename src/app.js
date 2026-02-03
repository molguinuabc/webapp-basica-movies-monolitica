import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import twig from 'twig';
import { inicializarBaseDeDatos } from './config/database.js';
import peliculasRoutes from './routes/peliculas.routes.js';

// Configuración para __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Inicializar Express
const app = express();

// Inicializar base de datos (solo una vez al inicio)
inicializarBaseDeDatos().catch(err => {
  console.error('Error crítico al inicializar base de datos:', err);
  process.exit(1);
});

// Middleware para parsing de formularios y JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configurar sesiones para mensajes flash
app.use(session({
  secret: process.env.SESSION_SECRET || 'secreto-super-seguro',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: process.env.NODE_ENV === 'production' }
}));

// Middleware para pasar mensajes flash a todas las vistas
app.use((req, res, next) => {
  res.locals.mensaje = req.session.mensaje;
  delete req.session.mensaje;
  next();
});

// Configurar twig (motor de plantillas)
// Configurar twig para buscar plantillas en el directorio views
twig.cache = process.env.NODE_ENV === 'production';

// Hacer twig disponible en las respuestas
app.use((req, res, next) => {
  res.render = (template, data = {}) => {
    return new Promise((resolve, reject) => {
      const templatePath = path.join(__dirname, 'views', template);
      twig.renderFile(templatePath, { ...res.locals, ...data }, (err, html) => {
        if (err) {
          reject(err);
        } else {
          resolve(html);
        }
      });
    });
  };
  next();
});

// Servir archivos estáticos desde /public
app.use(express.static(path.join(__dirname, 'public')));

// Registrar rutas
app.use('/', peliculasRoutes);

// Ruta para errores 404
app.use((req, res) => {
  res.status(404).send('Página no encontrada');
});

// Middleware de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).send('Error interno del servidor');
});

export default app;