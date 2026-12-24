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
  // envia los datos del formulario para poder crear un artista nuevo
  async function crearArtistas(e) {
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
      // Manda todos los datos al servidor para guardar al nuevo artista
      await api.post("/artistas/", formData);

      setNombre("");
      setBiografia("");
      setContacto("");
      setImagen(null);

      await cargarArtistas();
    } catch (err) {
      setError("No se realizó la creación del artista. Revisa los datos.");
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
      <form onSubmit={crearArtistas}>
        <h2>Nuevo artista</h2>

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
          <label>imagen</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImagen(e.target.files[0])}
          />
        </div>

        <button type="submit">Crear artista</button>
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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
export default Artistas;
