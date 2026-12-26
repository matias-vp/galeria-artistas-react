import { useState } from "react";
import api from "../api";

export default function FormComentario({ obraId, onComentado }) {
  const [autor, setAutor] = useState("");
  const [texto, setTexto] = useState("");
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  async function enviarComentario(e) {
    e.preventDefault();

    const nuevosErrores = {};
    if (!autor.trim()) nuevosErrores.autor = ["Escribe tu nombre."];
    if (!texto.trim()) nuevosErrores.texto = ["Escribe un comentario."];
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setEnviando(true);

    try {
      await api.post("/comentarios/", {
        autor: autor.trim(),
        obra: Number(obraId),
        texto: texto.trim(),
      });
      setTexto("");
      await onComentado();
    } catch (error) {
      const status = error.response?.status;

      if (!error.response) {
        setErrores({ general: "No se pudo conectar con el servidor." });
      } else if (status === 400) {
        setErrores(error.response.data);
      } else if (status === 404) {
        setErrores({ general: "La obra ya no existe." });
      } else {
        setErrores({ general: `Error ${status}. Intenta nuevamente.` });
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviarComentario} className="mt-4">
      <h3 className="h5">Deja un comentario</h3>

      {(errores.general || errores.obra) && (
        <div role="alert" className="alert alert-danger">
          {errores.general || errores.obra[0]}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="autor" className="form-label">Nombre</label>
        <input
          id="autor"
          className="form-control"
          maxLength={100}
          value={autor}
          onChange={(e) => setAutor(e.target.value)}
        />
        {errores.autor && (
          <small className="text-danger">{errores.autor[0]}</small>
        )}
      </div>

      <div className="mb-3">
        <label htmlFor="texto" className="form-label">Comentario</label>
        <textarea
          id="texto"
          className="form-control"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        {errores.texto && (
          <small className="text-danger">{errores.texto[0]}</small>
        )}
      </div>

      <button type="submit" className="btn btn-primary" disabled={enviando}>
        {enviando ? "Enviando..." : "Comentar"}
      </button>
    </form>
  );
}