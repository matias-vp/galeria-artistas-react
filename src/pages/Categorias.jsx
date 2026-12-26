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
    async function init() {
      await cargarCategoria();
    }
    init();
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
    <div className="container py-4" style={{ maxWidth: "720px" }}>
      <h1 className="h3 fw-semibold mb-4">Categorias</h1>

      <form onSubmit={crearCategoria} className="d-flex gap-2 mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Nombre de la categoria"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <button type="submit" className="btn btn-dark px-4">
          Crear
        </button>
      </form>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}

      <hr className="my-4" />

      <h2 className="h5 fw-semibold mb-3">Lista de categorias</h2>
      {cargando ? (
        <p className="text-muted">Cargando...</p>
      ) : (
        <ul className="list-group">
          {categorias.map((cat) => (
            <li key={cat.id} className="list-group-item">
              {cat.nombre}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Categorias;
