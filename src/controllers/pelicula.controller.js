import { PeliculaModel } from '../models/pelicula.model.js';

export class PeliculaController {
  // Listar películas (página principal) con soporte de búsqueda
  static async listarPeliculas(req, res) {
    try {
      const { q } = req.query;
      let peliculas;

      if (q && q.trim() !== '') {
        peliculas = await PeliculaModel.buscar(q.trim());
      } else {
        peliculas = await PeliculaModel.obtenerTodas();
      }

      // Renderizar la vista index con las películas
      const html = await res.render('peliculas/index.twig', {
        peliculas,
        terminoBusqueda: q || '',
        contador: peliculas.length
      });
      res.send(html);
    } catch (error) {
      console.error('Error al listar películas:', error);
      res.status(500).send('Error interno del servidor');
    }
  }

  // Mostrar formulario para crear o editar película
  static async mostrarFormulario(req, res) {
    try {
      const { id } = req.params;
      let pelicula = null;
      let modo = 'crear';

      if (id) {
        pelicula = await PeliculaModel.obtenerPorId(id);
        if (!pelicula) {
          req.session.mensaje = { tipo: 'danger', texto: `No se encontró la película con ID ${id}` };
          return res.redirect('/');
        }
        modo = 'editar';
      }

      // En una aplicación monolítica, el formulario está incluido en la página principal
      // Redirigimos a la página principal con un parámetro para abrir el formulario en modo edición
      req.session.formularioPelicula = pelicula;
      req.session.modoFormulario = modo;
      res.redirect('/#' + (modo === 'editar' ? `editar-${id}` : 'nueva'));
    } catch (error) {
      console.error('Error al mostrar formulario:', error);
      req.session.mensaje = { tipo: 'danger', texto: 'Error al cargar el formulario' };
      res.redirect('/');
    }
  }

  // Crear nueva película (POST)
  static async crearPelicula(req, res) {
    try {
      const { titulo, director, año, genero, duracion, calificacion } = req.body;

      // Validaciones (las mismas que en el controlador original)
      if (!titulo || !director || !año || !genero) {
        req.session.mensaje = { tipo: 'danger', texto: 'Los campos título, director, año y género son requeridos' };
        return res.redirect('/');
      }

      // Validar año
      const añoNum = parseInt(año);
      if (isNaN(añoNum) || añoNum < 1888 || añoNum > new Date().getFullYear() + 5) {
        req.session.mensaje = { tipo: 'danger', texto: 'El año debe ser un número válido' };
        return res.redirect('/');
      }

      // Validar duración
      let duracionNum = null;
      if (duracion && duracion.trim() !== '') {
        duracionNum = parseInt(duracion);
        if (isNaN(duracionNum) || duracionNum <= 0) {
          req.session.mensaje = { tipo: 'danger', texto: 'La duración debe ser un número positivo' };
          return res.redirect('/');
        }
      }

      // Validar calificación
      let calificacionNum = null;
      if (calificacion && calificacion.trim() !== '') {
        calificacionNum = parseFloat(calificacion);
        if (isNaN(calificacionNum) || calificacionNum < 0 || calificacionNum > 10) {
          req.session.mensaje = { tipo: 'danger', texto: 'La calificación debe estar entre 0 y 10' };
          return res.redirect('/');
        }
      }

      const nuevaPelicula = {
        titulo: titulo.trim(),
        director: director.trim(),
        año: añoNum,
        genero: genero.trim(),
        duracion: duracionNum,
        calificacion: calificacionNum
      };

      await PeliculaModel.crear(nuevaPelicula);

      req.session.mensaje = { tipo: 'success', texto: 'Película creada exitosamente' };
      res.redirect('/');
    } catch (error) {
      console.error('Error al crear película:', error);
      req.session.mensaje = { tipo: 'danger', texto: 'Error al crear la película' };
      res.redirect('/');
    }
  }

  // Actualizar película existente (POST)
  static async actualizarPelicula(req, res) {
    try {
      const { id } = req.params;
      const { titulo, director, año, genero, duracion, calificacion } = req.body;

      // Validar que la película existe
      const peliculaExistente = await PeliculaModel.obtenerPorId(id);
      if (!peliculaExistente) {
        req.session.mensaje = { tipo: 'danger', texto: `No se encontró la película con ID ${id}` };
        return res.redirect('/');
      }

      // Preparar datos actualizados (solo campos proporcionados)
      const datosActualizados = {};
      if (titulo !== undefined) datosActualizados.titulo = titulo.trim();
      if (director !== undefined) datosActualizados.director = director.trim();
      if (año !== undefined) {
        const añoNum = parseInt(año);
        if (isNaN(añoNum) || añoNum < 1888 || añoNum > new Date().getFullYear() + 5) {
          req.session.mensaje = { tipo: 'danger', texto: 'El año debe ser un número válido' };
          return res.redirect('/');
        }
        datosActualizados.año = añoNum;
      }
      if (genero !== undefined) datosActualizados.genero = genero.trim();

      if (duracion !== undefined && duracion.trim() !== '') {
        const duracionNum = parseInt(duracion);
        if (isNaN(duracionNum) || duracionNum <= 0) {
          req.session.mensaje = { tipo: 'danger', texto: 'La duración debe ser un número positivo' };
          return res.redirect('/');
        }
        datosActualizados.duracion = duracionNum;
      } else if (duracion === '') {
        datosActualizados.duracion = null;
      }

      if (calificacion !== undefined && calificacion.trim() !== '') {
        const calificacionNum = parseFloat(calificacion);
        if (isNaN(calificacionNum) || calificacionNum < 0 || calificacionNum > 10) {
          req.session.mensaje = { tipo: 'danger', texto: 'La calificación debe estar entre 0 y 10' };
          return res.redirect('/');
        }
        datosActualizados.calificacion = calificacionNum;
      } else if (calificacion === '') {
        datosActualizados.calificacion = null;
      }

      // Verificar que hay datos para actualizar
      if (Object.keys(datosActualizados).length === 0) {
        req.session.mensaje = { tipo: 'warning', texto: 'No se proporcionaron datos para actualizar' };
        return res.redirect('/');
      }

      const actualizado = await PeliculaModel.actualizar(id, datosActualizados);

      if (!actualizado) {
        req.session.mensaje = { tipo: 'danger', texto: 'Error al actualizar la película' };
        return res.redirect('/');
      }

      req.session.mensaje = { tipo: 'success', texto: 'Película actualizada exitosamente' };
      res.redirect('/');
    } catch (error) {
      console.error('Error al actualizar película:', error);
      req.session.mensaje = { tipo: 'danger', texto: 'Error al actualizar la película' };
      res.redirect('/');
    }
  }

  // Eliminar película (POST)
  static async eliminarPelicula(req, res) {
    try {
      const { id } = req.params;

      const eliminado = await PeliculaModel.eliminar(id);

      if (!eliminado) {
        req.session.mensaje = { tipo: 'danger', texto: `No se encontró la película con ID ${id}` };
        return res.redirect('/');
      }

      req.session.mensaje = { tipo: 'success', texto: 'Película eliminada exitosamente' };
      res.redirect('/');
    } catch (error) {
      console.error('Error al eliminar película:', error);
      req.session.mensaje = { tipo: 'danger', texto: 'Error al eliminar la película' };
      res.redirect('/');
    }
  }
}