import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function NuevaObra() {
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [artistaId, setArtistaId] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [imagen, setImagen] = useState(null);
  const [artistas, setArtistas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let activa = true;

    async function cargarCatalogos() {
      try {
        const [resArtistas, resCategorias] = await Promise.all([
          api.get("/artistas/"),
          api.get("/categorias/"),
        ]);

        if (!activa) return;
        setArtistas(resArtistas.data);
        setCategorias(resCategorias.data);
      } catch (error) {
        if (!activa) return;
        setErrores({
          general: error.response
            ? `Error ${error.response.status} al cargar artistas y categorías.`
            : "No se pudo conectar con el servidor.",
        });
      }
    }

    cargarCatalogos();

    return () => {
      activa = false;
    };
  }, []);

  async function crearObra(e) {
    e.preventDefault();
    setErrores({});
    setEnviando(true);

    const formData = new FormData();
    formData.append("titulo", titulo);
    formData.append("descripcion", descripcion);
    formData.append("artista", artistaId);
    if (categoriaId) formData.append("categoria", categoriaId);
    if (imagen) formData.append("imagen", imagen);

    try {
      const { data } = await api.post("/obras/", formData);
      navigate(`/obras/${data.id}`);
    } catch (error) {
      const status = error.response?.status;

      if (!error.response) {
        setErrores({ general: "No se pudo conectar con el servidor." });
      } else if (status === 400) {
        setErrores(error.response.data);
      } else if (status === 404) {
        setErrores({ general: "No se encontró el recurso solicitado." });
      } else {
        setErrores({ general: `Error ${status} al crear la obra.` });
      }
      setEnviando(false);
    }
  }

  return (
    <section className="container py-4" style={{ maxWidth: "600px" }}>
      <h1 className="mb-4">Nueva obra</h1>

      {(errores.general || errores.detail) && (
        <div role="alert" className="alert alert-danger">
          {errores.general || errores.detail}
        </div>
      )}

      <form onSubmit={crearObra}>
        <div className="mb-3">
          <label htmlFor="titulo" className="form-label">Título</label>
          <input
            id="titulo"
            className="form-control"
            maxLength={100}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
          {errores.titulo && (
            <small className="text-danger">{errores.titulo[0]}</small>
          )}
        </div>

        <div className="mb-3">
          <label htmlFor="descripcion" className="form-label">Descripción</label>
          <textarea
            id="descripcion"
            className="form-control"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
          {errores.descripcion && (
            <small className="text-danger">{errores.descripcion[0]}</small>
          )}
        </div>

        <div className="mb-3">
          <label htmlFor="artista" className="form-label">Artista</label>
          <select
            id="artista"
            className="form-select"
            value={artistaId}
            onChange={(e) => setArtistaId(e.target.value)}
          >
            <option value="">Selecciona un artista</option>
            {artistas.map((artista) => (
              <option key={artista.id} value={artista.id}>
                {artista.nombre}
              </option>
            ))}
          </select>
          {errores.artista && (
            <small className="text-danger">{errores.artista[0]}</small>
          )}
        </div>

        <div className="mb-3">
          <label htmlFor="categoria" className="form-label">Categoría</label>
          <select
            id="categoria"
            className="form-select"
            value={categoriaId}
            onChange={(e) => setCategoriaId(e.target.value)}
          >
            <option value="">Sin categoría</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
          {errores.categoria && (
            <small className="text-danger">{errores.categoria[0]}</small>
          )}
        </div>

        <div className="mb-3">
          <label htmlFor="imagen" className="form-label">Imagen</label>
          <input
            id="imagen"
            type="file"
            accept="image/*"
            className="form-control"
            onChange={(e) => setImagen(e.target.files[0] ?? null)}
          />
          {errores.imagen && (
            <small className="text-danger">{errores.imagen[0]}</small>
          )}
        </div>

        <button type="submit" className="btn btn-primary me-2" disabled={enviando}>
          {enviando ? "Guardando..." : "Crear obra"}
        </button>
        <Link to="/" className="btn btn-outline-secondary">Cancelar</Link>
      </form>
    </section>
  );
}