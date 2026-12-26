import { useEffect, useState } from "react";
import api from "../api";

function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [nombre, setNombre] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  //trae la lista de categoria al abrir la pagina
  async function cargarCategoria() {
    try {
      const res = await api.get("/categorias/");
      setCategorias(res.data);
    } catch (err) {
      if (!err.response) {
        setError("Error de red: no se pudo conectar con el servidor.");
      } else {
        setError("No se pudieron cargar las categorías");
      }
    } finally {
      setCargando(false);
    }
  }
  useEffect(() => {
    cargarCategoria();
  }, []);

  async function crearCategoria(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!nombre.trim()) {
      setError("Escribe un nombre para la categoría.");
      return;
    }
    try {
      await api.post("/categorias/", { nombre: nombre.trim() });
      setNombre("");
      setMensaje("Categoria creada.");
      cargarCategoria();
    } catch (err) {
      if (!err.response) {
        setError("Error de red: no se pudo conectar con el servidor.");
      } else if (err.response.status === 400) {
        setError("Error 400: la categoria ya existe o el nombre no es válido.");
      } else {
        setError("No se pudo craer la categoria.");
      }
    }
  }
  return (
    <div>
      <h1>Categorias</h1>

      <form onSubmit={crearCategoria}>
        <input
          type="text"
          placeholder="Nombre de la categoria"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <button type="submit">Crear</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {mensaje && <p style={{ color: "green" }}>{mensaje}</p>}

      <hr />

      <h2>Lista de categorias</h2>
      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <ul>
          {categorias.map((cat) => (
            <li key={cat.id}>{cat.nombre}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Categorias;
