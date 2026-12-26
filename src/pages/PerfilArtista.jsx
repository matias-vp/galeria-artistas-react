import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";

function PerfilArtista() {
  const { id } = useParams();

  const [artista, setArtista] = useState(null);
  const [obras, setObras] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarPerfil() {
      try {
        setCargando(true);
        setError("");

        const [resArtista, resObras] = await Promise.all([
          api.get(`/artistas/${id}/`),
          api.get("/obras/", { params: { artista: id } }),
        ]);

        setArtista(resArtista.data);
        setObras(resObras.data);
      } catch (err) {
        if (!err.response) {
          setError("Error de red: no se pudo conectar con el servidor.");
        } else if (err.response?.status === 404) {
          setError("El artista solicitado no existe.");
        } else {
          setError("No se pudo cargar el perfil del artista.");
        }
      } finally {
        setCargando(false);
      }
    }
    cargarPerfil();
  }, [id]);

  if (cargando)
    return (
      <p className="container py-4 text-muted">
        Cargando perfil del artista...
      </p>
    );
  if (error) {
    return (
      <div className="container py-4" style={{ maxWidth: "720px" }}>
        <div className="alert alert-danger py-2">{error}</div>
        <Link to="/artistas" className="btn btn-outline-secondary btn-sm">
          ← Volver a artistas
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ maxWidth: "960px" }}>
      <Link
        to="/artistas"
        className="text-muted text-decoration-none d-inline-block mb-3"
      >
        ← Volver a artistas
      </Link>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4 d-flex flex-column flex-md-row gap-4 align-items-start">
          {artista.imagen && (
            <img
              src={artista.imagen}
              alt={artista.nombre}
              className="rounded object-fit-cover"
              style={{ width: "160px", height: "160px" }}
            />
          )}
          <div>
            <h1 className="h3 fw-semibold mb-2">{artista.nombre}</h1>
            <p className="mb-2">
              <strong>Biografía:</strong> {artista.biografia || "Sin biografía"}
            </p>
            <p className="text-muted mb-0">
              <strong>Contacto:</strong> {artista.contacto || "Sin contacto"}
            </p>
          </div>
        </div>
      </div>

      <h2 className="h5 fw-semibold mb-3">Obras de {artista.nombre}</h2>

      {obras.length === 0 ? (
        <p className="text-muted">
          Este artista aún no tiene obras registradas.
        </p>
      ) : (
        <div className="row g-4">
          {obras.map((obra) => (
            <div key={obra.id} className="col-12 col-md-6 col-lg-4">
              <div className="card border-0 shadow-sm h-100">
                {obra.imagen && (
                  <img
                    src={obra.imagen}
                    alt={obra.titulo}
                    className="card-img-top object-fit-cover"
                    style={{ height: "180px" }}
                  />
                )}
                <div className="card-body d-flex flex-column">
                  <h3 className="h6 fw-semibold mb-1">{obra.titulo}</h3>
                  <p className="small text-muted mb-2">
                    <strong>Categoría:</strong>{" "}
                    {obra.categoria ? obra.categoria.nombre : "Sin categoría"}
                  </p>
                  <p className="small mb-3">
                    {obra.descripcion || "Sin descripción"}
                  </p>
                  <Link
                    to={`/obras/${obra.id}`}
                    className="btn btn-outline-dark btn-sm mt-auto"
                  >
                    Ver detalle de la obra
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PerfilArtista;
