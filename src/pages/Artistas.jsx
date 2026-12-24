import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Artistas() {
  const [artistas, setArtistas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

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

  useEffect(() => {
    cargarArtistas();
  }, []);

  if (cargando) return <p>Cargando artistas ..</p>;

  return (
    <div>
      <h1>Artistas</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {artistas.length === 0 ? (
        <p>No hay artistas registrados.</p>
      ) : (
        <ul>
          {artistas.map((artista) => (
            <li key={artista.id}>
              <h3>{artista.nombre}</h3>
              {artista.imagen && (
                <img
                  src={artista.imagen}
                  alt={artista.nombre}
                  width="120"
                />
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
