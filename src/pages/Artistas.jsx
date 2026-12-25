import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import ArtistaForm from "./ArtistaForm";

function Artistas() {
  //Variables que react vigila para actualizar la pantalla

  const [artistas, setArtistas] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [error, setError] = useState("");
  const [errores, setErrores] = useState({});

  //Variables para guardar lo que el usuario escribe o elige en el formulario
  const [nombre, setNombre] = useState("");
  const [biografia, setBiografia] = useState("");
  const [contacto, setContacto] = useState("");
  const [imagen, setImagen] = useState(null);

  const [editandoId, setEditantoId] = useState(null);

  // va al servidor y trae la lista artistas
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

  // envia los datos del formulario para poder crear un artista nuevo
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
    cargarArtistas();
  }, []);

  if (cargando) return <p>Cargando artistas ..</p>;

  return (
    <div>
      <h1>Artistas</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {/*Formulario para crear artistas*/}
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

      <hr />

      {artistas.length === 0 ? (
        <p>No hay artistas registrados.</p>
      ) : (
        <ul>
          {artistas.map((artista) => (
            <li key={artista.id}>
              <h3>{artista.nombre}</h3>
              {artista.imagen && (
                <img src={artista.imagen} alt={artista.nombre} width="120" />
              )}
              <p>Biografia: {artista.biografia || "sin biografia"}</p>
              <p>Contacto: {artista.contacto || "Sin contacto"}</p>
              <Link to={`/artistas/${artista.id}`}> Ver perfil y obras </Link>
              <button type="button" onClick={() => iniciarEdicion(artista)}>
                Editar
              </button>
              <button type="button" onClick={() => eliminarArtista(artista)}>
                {" "}
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
export default Artistas;
