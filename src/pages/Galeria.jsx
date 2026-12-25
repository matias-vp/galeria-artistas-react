import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function obtenerMensajeError(error) {
  if (!error.response) {
    return 'No se pudo conectar con el servidor. Revisa tu conexión a internet.';
  }

  const { status, data } = error.response;

  if (typeof data === 'string' && data.includes('<!DOCTYPE html>')) {
    return `Error ${status}: la ruta solicitada no devolvió una respuesta válida.`;
  }

  if (status === 404) {
    return 'No se encontró el listado de obras.';
  }

  if (data?.detail) {
    return String(data.detail);
  }

  return `Error ${status} al cargar las obras.`;
}

export default function Galeria() {
  const [obras, setObras] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activa = true;

    async function cargarObras() {
      setCargando(true);
      setError('');

      try {
        const { data } = await api.get('/obras/');
        if (activa) {
          setObras(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (activa) {
          setError(obtenerMensajeError(err));
        }
      } finally {
        if (activa) {
          setCargando(false);
        }
      }
    }

    cargarObras();

    return () => {
      activa = false;
    };
  }, []);

  return (
    <section className="container py-4">
      <h1 className="mb-4">Galería de obras</h1>

      {cargando && <p className="text-muted">Cargando obras...</p>}

      {!cargando && error && (
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
      )}

      {!cargando && !error && obras.length === 0 && (
        <p className="text-muted">No hay obras registradas todavía.</p>
      )}

      {!cargando && !error && obras.length > 0 && (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-3">
          {obras.map((obra) => {
            const nombreArtista =
              typeof obra.artista === 'object' && obra.artista !== null
                ? obra.artista.nombre
                : `Artista #${obra.artista}`;

            const nombreCategoria =
              typeof obra.categoria === 'object' && obra.categoria !== null
                ? obra.categoria.nombre
                : 'Sin categoría';

            return (
              <div className="col" key={obra.id}>
                <Link
                  to={`/obras/${obra.id}`}
                  className="card h-100 text-decoration-none text-dark"
                >
                  {obra.imagen ? (
                    <img
                      src={obra.imagen}
                      alt={obra.titulo || 'Obra sin título'}
                      className="card-img-top"
                      style={{ height: '180px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      className="bg-light text-muted d-flex align-items-center justify-content-center"
                      style={{ height: '180px' }}
                    >
                      Sin imagen
                    </div>
                  )}

                  <div className="card-body">
                    <h2 className="h5 card-title">{obra.titulo}</h2>
                    <p className="card-text mb-1">Artista: {nombreArtista}</p>
                    <p className="card-text text-muted mb-0">
                      Categoría: {nombreCategoria}
                    </p>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}