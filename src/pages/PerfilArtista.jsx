import { useEffect, useState } from "react";
import {  Link ,useParams } from "react-router-dom";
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
          setError("no se pudo cargar el perfil del artista.");
        }
      } finally {
        setCargando(false);
      }
    }
    cargarPerfil();
  }, [id]);

  if (cargando) return <p>cargando perfil del artista...</p>;
  if (error) {
    return (
      <div>
        <p style={{ color: "red" }}>{error}</p>
        <Link to="/artistas"> Volver a artistas</Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/artistas">Volver a artistas</Link>
      <h1>{artista.nombre}</h1>
      {artista.imagen && (
        <img src={artista.imagen} alt={artista.nombre} width="180" />
      )}
      <p>
        <strong>Biografia:</strong> {artista.biografia || "sin biografia "}
      </p>
      <p>
        <strong>Contacto:</strong> {artista.contacto || "sin contacto"}
      </p>

      <hr />

      <h2>Obras de {artista.nombre}</h2>
      {obras.length === 0 ? (
        <p>Este artista aún no tiene obras registradas.</p>
      ) : (
        <ul>
          {obras.map((obra) => (
            <li key={obra.id}>
              <h3>{obra.titulo}</h3>
              {obra.imagen && (
                <img src={obra.imagen} alt={obra.titulo} width="150" />
              )}
              <p>
                <strong>Categoría:</strong>{" "}
                {obra.categoria ? obra.categoria.nombre : "Sin categoría"}
              </p>
              <p>{obra.descripcion || "Sin descripción"}</p>
              <Link to={`/obras/${obra.id}`}>Ver detalle de la obra</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
export default PerfilArtista;
