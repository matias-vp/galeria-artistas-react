import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Artistas() {
  //Variables que react vigila para actualizar la pantalla

  const [artistas, setArtistas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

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
      setError("No se pudieron cargar los artistas.");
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
  }

  function cancelarEdition() {
    setEditantoId(null);
    setNombre("");
    setBiografia("");
    setContacto("");
    setImagen(null);
    setError("");
  }

  // envia los datos del formulario para poder crear un artista nuevo
  async function guardarArtista(e) {
    e.preventDefault();
    setError("");

    if (!nombre.trim()) {
      setError("El nombre no puede estar vacio");
      return;
    }
    // Junta todos los datos del formulario en un solo envío (necesario para subir fotos)
    const formData = new FormData();
    formData.append("nombre", nombre.trim());
    formData.append("biografia", biografia.trim());
    formData.append("contacto", contacto.trim());
    if (imagen) {
      // Si eligieron una foto, también la incluimos en el envío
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
      setError("No se pudo guardar el artista. revisa los datos.");
    }
  }

  async function eliminarArtista(artista) {
    const confirmar = window.confirm(
      `¿Seguro que quieres eliminar a "${artista.nombre}"?`,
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
      setError("No se pudo eliminar el artista.");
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
      <form onSubmit={guardarArtista}>
        <h2>{editandoId ? "Editando artista" : "Nuevo artista"}</h2>

        <div>
          <label>Nombre</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>
        <div>
          <label>Biografia</label>
          <textarea
            value={biografia}
            onChange={(e) => setBiografia(e.target.value)}
          ></textarea>
        </div>
        <div>
          <label>Contacto</label>
          <input
            type="text"
            value={contacto}
            onChange={(e) => setContacto(e.target.value)}
          />
        </div>
        <div>
          <label>
            imagen{" "}
            {editandoId && "(opcional, deja vacio para mantener la actual)"}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImagen(e.target.files[0])}
          />
        </div>

        <button type="submit">
          {editandoId ? "Guardar cambios" : "Crear artista"}
        </button>
        {editandoId && (
          <button type="button" onClick={cancelarEdition}>
            cancelar
          </button>
        )}
      </form>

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
              <p>Contacto: {artista.contacto || "sin contacto"}</p>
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
