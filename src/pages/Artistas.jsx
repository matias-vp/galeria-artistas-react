import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import ArtistaForm from "./ArtistaForm";

function Artistas() {
  const [artistas, setArtistas] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [error, setError] = useState("");
  const [errores, setErrores] = useState({});

  const [nombre, setNombre] = useState("");
  const [biografia, setBiografia] = useState("");
  const [contacto, setContacto] = useState("");
  const [imagen, setImagen] = useState(null);

  const [editandoId, setEditantoId] = useState(null);

  async function cargarArtistas() {
    try {
      setCargando(true);
      setError("");
      const res = await api.get("/artistas/");
      setArtistas(res.data);
    } catch (err) {
      if (!err.response) {
        setError("Error de red: no se pudo realizar la conexión al servidor");
      } else if (err.response?.status === 404) {
        setError("No se encontró la ruta artistas.");
      } else {
        setError("No se pudieron cargar los artistas.");
      }
    } finally {
      setCargando(false);
    }
  }

  function iniciarEdicion(artista) {
    setEditantoId(artista.id);
    setNombre(artista.nombre || "");
    setBiografia(artista.biografia || "");
    setContacto(artista.contacto || "");
    setImagen(null);
    setError("");
    setErrores({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdition() {
    setEditantoId(null);
    setNombre("");
    setBiografia("");
    setContacto("");
    setImagen(null);
    setError("");
    setErrores({});
  }

  async function guardarArtista(e) {
    e.preventDefault();
    setError("");
    setErrores({});

    const nuevosErrores = {};
    if (!nombre.trim()) {
      nuevosErrores.nombre = ["El nombre no puede estar vacío."];
    }
    if (contacto.trim()) {
      const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto.trim());
      if (!emailValido) {
        nuevosErrores.contacto = [
          "Introduzca una dirección de correo electrónico válido.",
        ];
      }
    }
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }
    const formData = new FormData();
    formData.append("nombre", nombre.trim());
    formData.append("biografia", biografia.trim());
    formData.append("contacto", contacto.trim());
    if (imagen) {
      formData.append("imagen", imagen);
    }

    try {
      if (editandoId) {
        await api.patch(`/artistas/${editandoId}/`, formData);
      } else {
        await api.post("/artistas/", formData);
      }
      cancelarEdition();
      await cargarArtistas();
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (!err.response) {
        setError("Error de red: revisa tu conexión a internet.");
      } else if (status === 400 && data && typeof data === "object") {
        setErrores(data);
      } else if (status === 404) {
        setError("El artista que intentas editar ya no existe.");
      } else {
        setError("No se pudo guardar el artista. Intenta nuevamente.");
      }
    }
  }

  async function eliminarArtista(artista) {
    const confirmar = window.confirm(
      `¿Seguro que quieres eliminar a "${artista.nombre}"? También se eliminarán todas sus obras y comentarios`,
    );
    if (!confirmar) return;

    try {
      setError("");
      await api.delete(`/artistas/${artista.id}/`);

      if (editandoId === artista.id) {
        cancelarEdition();
      }
      setArtistas(artistas.filter((item) => item.id !== artista.id));
    } catch (err) {
      if (!err.response) {
        setError("Error de red: no se pudo conectar al servidor.");
      } else if (err.response?.status === 404) {
        setError("El artista ya no existe.");
      } else {
        setError("No se pudo eliminar el artista.");
      }
    }
  }

  useEffect(() => {
    async function init() {
      await cargarArtistas();
    }
    init();
  }, []);

  if (cargando)
    return <p className="container py-4 text-muted">Cargando artistas...</p>;

  return (
    <div className="container py-4" style={{ maxWidth: "860px" }}>
      <h1 className="h3 fw-semibold mb-4">Artistas</h1>
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <ArtistaForm
        editandoId={editandoId}
        nombre={nombre}
        setNombre={setNombre}
        biografia={biografia}
        setBiografia={setBiografia}
        contacto={contacto}
        setContacto={setContacto}
        setImagen={setImagen}
        guardarArtista={guardarArtista}
        cancelarEdition={cancelarEdition}
        errores={errores}
      />

      {artistas.length === 0 ? (
        <p className="text-muted">No hay artistas registrados.</p>
      ) : (
        <div className="row g-3">
          {artistas.map((artista) => (
            <div key={artista.id} className="col-12 col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex gap-3 mb-3">
                    {artista.imagen && (
                      <img
                        src={artista.imagen}
                        alt={artista.nombre}
                        className="rounded object-fit-cover"
                        style={{ width: "80px", height: "80px" }}
                      />
                    )}
                    <div>
                      <h3 className="h6 fw-semibold mb-1">{artista.nombre}</h3>
                      <p className="small text-muted mb-1">
                        {artista.contacto || "Sin contacto"}
                      </p>
                      <p className="small mb-0">
                        {artista.biografia || "Sin biografía"}
                      </p>
                    </div>
                  </div>
                  <div className="d-flex gap-2 mt-auto">
                    <Link
                      to={`/artistas/${artista.id}`}
                      className="btn btn-outline-dark btn-sm"
                    >
                      Ver perfil
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => iniciarEdicion(artista)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm ms-auto"
                      onClick={() => eliminarArtista(artista)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Artistas;
