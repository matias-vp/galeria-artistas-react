import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";

function obtenerErrores(error) {
  const status = error.response?.status;

  if (!error.response) {
    return { general: "No se pudo conectar con el servidor." };
  }

  if (status === 400) {
    return error.response.data;
  }

  if (status === 404) {
    return { general: "La obra no existe o fue eliminada." };
  }

  return { general: `Error ${status}. Intenta nuevamente.` };
}

export default function EditarObra() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(true);
  const [cargada, setCargada] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let activa = true;

    async function cargarDatos() {
      try {
        const [resObra, resCategorias] = await Promise.all([
          api.get(`/obras/${id}/`),
          api.get("/categorias/"),
        ]);

        if (!activa) return;
        setTitulo(resObra.data.titulo);
        setDescripcion(resObra.data.descripcion ?? "");
        setCategoriaId(resObra.data.categoria?.id ?? "");
        setCategorias(resCategorias.data);
        setCargada(true);
      } catch (error) {
        if (activa) setErrores(obtenerErrores(error));
      } finally {
        if (activa) setCargando(false);
      }
    }

    cargarDatos();

    return () => {
      activa = false;
    };
  }, [id]);

  async function guardarCambios(e) {
    e.preventDefault();
    setErrores({});
    setEnviando(true);

    try {
      await api.patch(`/obras/${id}/`, {
        titulo,
        descripcion,
        categoria: categoriaId || null,
      });
      navigate(`/obras/${id}`);
    } catch (error) {
      setErrores(obtenerErrores(error));
      setEnviando(false);
    }
  }

  if (cargando) {
    return <p className="container py-4 text-muted">Cargando obra...</p>;
  }

  return (
    <section className="container py-4" style={{ maxWidth: "600px" }}>
      <h1 className="mb-4">Editar obra</h1>

      {(errores.general || errores.detail) && (
        <div role="alert" className="alert alert-danger">
          {errores.general || errores.detail}
        </div>
      )}

      {!cargada ? (
        <Link to="/" className="btn btn-outline-secondary">
          Volver a la galería
        </Link>
      ) : (
        <form onSubmit={guardarCambios}>
          <div className="mb-3">
            <label htmlFor="titulo" className="form-label">Título</label>
            <input
              id="titulo"
              className="form-control"
              maxLength={100}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />
            {errores.titulo && (
              <small className="text-danger">{errores.titulo[0]}</small>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="descripcion" className="form-label">Descripción</label>
            <textarea
              id="descripcion"
              className="form-control"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
            {errores.descripcion && (
              <small className="text-danger">{errores.descripcion[0]}</small>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="categoria" className="form-label">Categoría</label>
            <select
              id="categoria"
              className="form-select"
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
            >
              <option value="">Sin categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
            {errores.categoria && (
              <small className="text-danger">{errores.categoria[0]}</small>
            )}
          </div>

          <button type="submit" className="btn btn-primary me-2" disabled={enviando}>
            {enviando ? "Guardando..." : "Guardar cambios"}
          </button>
          <Link to={`/obras/${id}`} className="btn btn-outline-secondary">
            Cancelar
          </Link>
        </form>
      )}
    </section>
  );
}