import { Router } from 'express';
import { PeliculaController } from '../controllers/pelicula.controller.js';

const router = Router();

// Página principal con listado de películas y búsqueda
router.get('/', PeliculaController.listarPeliculas);

// Mostrar formulario para nueva película
router.get('/peliculas/nueva', (req, res) => {
  // Redirigir a la página principal con ancla para abrir formulario
  res.redirect('/#nueva');
});

// Mostrar formulario para editar película existente
router.get('/peliculas/:id/editar', PeliculaController.mostrarFormulario);

// Crear nueva película
router.post('/peliculas', PeliculaController.crearPelicula);

// Actualizar película existente
router.post('/peliculas/:id/actualizar', PeliculaController.actualizarPelicula);

// Eliminar película
router.post('/peliculas/:id/eliminar', PeliculaController.eliminarPelicula);

export default router;