import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function obtenerMensajeError(error) {
  if (!error.response) {
    return "No se pudo conectar con el servidor. Revisa tu conexión a internet.";
  }

  const { status, data } = error.response;

  if (typeof data === "string" && data.includes("<!DOCTYPE html>")) {
    return `Error ${status}: la ruta solicitada no devolvió una respuesta válida.`;
  }

  if (status === 404) {
    return "No se encontró el listado de obras.";
  }

  if (data?.detail) {
    return String(data.detail);
  }

  return `Error ${status} al cargar las obras.`;
}

export default function Galeria() {
  const [obras, setObras] = useState([]);
  const [artistas, setArtistas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [artistaId, setArtistaId] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [errorFiltros, setErrorFiltros] = useState("");

  useEffect(() => {
    let activa = true;

    async function cargarCatalogos() {
      try {
        const [resArtistas, resCategorias] = await Promise.all([
          api.get("/artistas/"),
          api.get("/categorias/"),
        ]);

        if (!activa) return;
        setArtistas(Array.isArray(resArtistas.data) ? resArtistas.data : []);
        setCategorias(
          Array.isArray(resCategorias.data) ? resCategorias.data : [],
        );
      } catch (err) {
        if (!activa) return;
        const status = err.response?.status;
        setErrorFiltros(
          status
            ? `Error ${status} al cargar los filtros.`
            : "No se pudieron cargar los filtros. Revisa tu conexión.",
        );
      }
    }

    cargarCatalogos();

    return () => {
      activa = false;
    };
  }, []);

  useEffect(() => {
    let activa = true;

    async function cargarObras() {
      setCargando(true);
      setError("");

      try {
        const params = {};
        if (artistaId) params.artista = artistaId;
        if (categoriaId) params.categoria = categoriaId;

        const { data } = await api.get("/obras/", { params });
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
  }, [artistaId, categoriaId]);

  return (
    <section className="container py-5" style={{ maxWidth: "860px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 mb-0">Galería de obras</h1>
        <Link to="/obras/nueva" className="btn btn-dark">
          Nueva obra
        </Link>
      </div>

      <div className="row g-2 mb-4">
        <div className="col-12 col-sm-5">
          <select
            className="form-select"
            value={artistaId}
            onChange={(e) => setArtistaId(e.target.value)}
            aria-label="Filtrar por artista"
          >
            <option value="">Todos los artistas</option>
            {artistas.map((artista) => (
              <option key={artista.id} value={artista.id}>
                {artista.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-sm-5">
          <select
            className="form-select"
            value={categoriaId}
            onChange={(e) => setCategoriaId(e.target.value)}
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-sm-2 d-grid">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              setArtistaId("");
              setCategoriaId("");
            }}
          >
            Limpiar
          </button>
        </div>
      </div>

      {errorFiltros && (
        <div role="alert" className="alert alert-warning">
          {errorFiltros}
        </div>
      )}

      {cargando && <p className="text-muted">Cargando obras...</p>}

      {!cargando && error && (
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
      )}

      {!cargando && !error && obras.length === 0 && (
        <p className="text-muted">No hay obras con esos filtros.</p>
      )}

      {!cargando && !error && obras.length > 0 && (
        <div className="row row-cols-1 row-cols-md-2 g-3">
          {obras.map((obra) => {
            const nombreArtista =
              typeof obra.artista === "object" && obra.artista !== null
                ? obra.artista.nombre
                : `Artista #${obra.artista}`;

            const nombreCategoria =
              typeof obra.categoria === "object" && obra.categoria !== null
                ? obra.categoria.nombre
                : "Sin categoría";

            return (
              <div className="col" key={obra.id}>
                <Link
                  to={`/obras/${obra.id}`}
                  className="card h-100 border-0 shadow-sm overflow-hidden text-decoration-none text-dark"
                >
                  <div className="ratio ratio-4x3 bg-light">
                    {obra.imagen ? (
                      <img
                        src={obra.imagen}
                        alt={obra.titulo || "Obra sin título"}
                        className="object-fit-contain"
                      />
                    ) : (
                      <div className="d-flex align-items-center justify-content-center text-muted">
                        Sin imagen
                      </div>
                    )}
                  </div>

                  <div className="card-body">
                    <h2 className="h5 card-title">{obra.titulo}</h2>
                    <p className="card-text text-muted mb-2">{nombreArtista}</p>
                    <span className="badge text-bg-dark">
                      {nombreCategoria}
                    </span>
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
