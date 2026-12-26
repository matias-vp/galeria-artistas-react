import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";
import FormComentario from "../components/FormComentario";

function obtenerMensajeError(error) {
  const status = error.response?.status;
  const data = error.response?.data;

  if (!error.response) {
    return "No se pudo conectar con el servidor. Revisa tu conexión a internet.";
  }

  if (status === 404) {
    return "La obra que buscas no existe o fue eliminada.";
  }

  if (data?.detail) {
    return String(data.detail);
  }

  return `Error ${status} al cargar la obra.`;
}

export default function DetalleObra() {
  const { id } = useParams();
  const [obra, setObra] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState("");
  const [errorComentario, setErrorComentario] = useState("");

  useEffect(() => {
    let activa = true;

    async function cargarObra() {
      try {
        const { data } = await api.get(`/obras/${id}/`);
        if (activa) {
          setObra(data);
          setError("");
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

    void cargarObra();

    return () => {
      activa = false;
    };
  }, [id]);

  async function eliminarObra() {
    if (!window.confirm("¿Eliminar esta obra y sus comentarios?")) return;

    setEliminando(true);
    setErrorEliminar("");

    try {
      await api.delete(`/obras/${id}/`);
      await navigate("/");
    } catch (err) {
      const status = err.response?.status;

      if (!err.response) {
        setErrorEliminar("No se pudo conectar con el servidor.");
      } else if (status === 404) {
        setErrorEliminar("La obra ya no existe.");
      } else {
        setErrorEliminar(
          err.response.data?.detail ?? `Error ${status} al eliminar la obra.`,
        );
      }
      setEliminando(false);
    }
  }

  async function recargarObra() {
    const { data } = await api.get(`/obras/${id}/`);
    setObra(data);
  }

  async function eliminarComentario(comentarioId) {
    if (!window.confirm("¿Eliminar este comentario?")) return;
    setErrorComentario("");

    try {
      await api.delete(`/comentarios/${comentarioId}/`);
      setObra((actual) => ({
        ...actual,
        comentarios: actual.comentarios.filter((c) => c.id !== comentarioId),
      }));
    } catch (err) {
      const status = err.response?.status;

      if (!err.response) {
        setErrorComentario("No se pudo conectar con el servidor.");
      } else if (status === 404) {
        setErrorComentario("El comentario ya no existe. Recarga la página.");
      } else {
        setErrorComentario(
          err.response.data?.detail ?? `Error ${status} al eliminar.`,
        );
      }
    }
  }

  if (cargando) {
    return <p className="container py-4 text-muted">Cargando obra...</p>;
  }

  if (error) {
    return (
      <section className="container py-4">
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
        <Link to="/" className="btn btn-outline-secondary">
          Volver a la galería
        </Link>
      </section>
    );
  }

  const comentarios = obra.comentarios ?? [];

  return (
    <section className="container py-4">
      <Link to="/" className="btn btn-outline-secondary mb-3">
        Volver a la galería
      </Link>

      <div className="row g-4">
        <div className="col-12 col-md-6">
          {obra.imagen ? (
            <img
              src={obra.imagen}
              alt={obra.titulo}
              className="img-fluid rounded"
            />
          ) : (
            <div
              className="bg-light text-muted d-flex align-items-center justify-content-center rounded"
              style={{ height: "300px" }}
            >
              Sin imagen
            </div>
          )}
        </div>

        <div className="col-12 col-md-6">
          <h1>{obra.titulo}</h1>
          <p className="mb-1">
            <strong>Artista:</strong> {obra.artista?.nombre ?? "Sin artista"}
          </p>
          <p>
            <strong>Categoría:</strong>{" "}
            {obra.categoria?.nombre ?? "Sin categoría"}
          </p>
          <p>{obra.descripcion || "Sin descripción."}</p>
          <Link to={`/obras/${id}/editar`} className="btn btn-primary">
            Editar obra
          </Link>
          <button
            type="button"
            className="btn btn-danger ms-2"
            onClick={eliminarObra}
            disabled={eliminando}
          >
            {eliminando ? "Eliminando..." : "Eliminar obra"}
          </button>

          {errorEliminar && (
            <div role="alert" className="alert alert-danger mt-3">
              {errorEliminar}
            </div>
          )}
        </div>
      </div>

      <h2 className="h4 mt-4">Comentarios</h2>

      {errorComentario && (
        <div role="alert" className="alert alert-danger">
          {errorComentario}
        </div>
      )}

      {comentarios.length === 0 ? (
        <p className="text-muted">Esta obra todavía no tiene comentarios.</p>
      ) : (
        <ul className="list-group">
          {comentarios.map((comentario) => (
            <li key={comentario.id} className="list-group-item">
              <strong>{comentario.autor}</strong>
              <p className="mb-1">{comentario.texto}</p>
              <small className="text-muted">
                {new Date(comentario.fecha).toLocaleDateString("es-CL")}
              </small>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger d-block mt-2"
                onClick={() => eliminarComentario(comentario.id)}
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}

      <FormComentario obraId={id} onComentado={recargarObra} />
    </section>
  );
}
