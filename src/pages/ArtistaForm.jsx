function ArtistaForm({
  editandoId,
  nombre,
  setNombre,
  biografia,
  setBiografia,
  contacto,
  setContacto,
  setImagen,
  guardarArtista,
  cancelarEdition,
  errores,
}) {
  return (
    <form
      onSubmit={guardarArtista}
      noValidate
      className="card border-0 shadow-sm p-4 mb-4"
    >
      <h2 className="h5 fw-semibold mb-3">
        {editandoId ? "Editando artista" : "Nuevo artista"}
      </h2>

      <div className="mb-3">
        <label className="form-label">Nombre</label>
        <input
          type="text"
          className="form-control"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        {errores.nombre && (
          <small className="text-danger">{errores.nombre[0]}</small>
        )}
      </div>

      <div className="mb-3">
        <label className="form-label">Biografía</label>
        <textarea
          className="form-control"
          rows="2"
          value={biografia}
          onChange={(e) => setBiografia(e.target.value)}
        ></textarea>
        {errores.biografia && (
          <small className="text-danger">{errores.biografia[0]}</small>
        )}
      </div>

      <div className="mb-3">
        <label className="form-label">Contacto</label>
        <input
          type="email"
          className="form-control"
          value={contacto}
          onChange={(e) => setContacto(e.target.value)}
        />
        {errores.contacto && (
          <small className="text-danger">{errores.contacto[0]}</small>
        )}
      </div>

      <div className="mb-3">
        <label className="form-label">
          Imagen{" "}
          {editandoId && "(opcional, deja vacío para mantener la actual)"}
        </label>
        <input
          type="file"
          className="form-control"
          accept="image/*"
          onChange={(e) => setImagen(e.target.files[0])}
        />
        {errores.imagen && (
          <small className="text-danger">{errores.imagen[0]}</small>
        )}
      </div>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-dark">
          {editandoId ? "Guardar cambios" : "Crear artista"}
        </button>
        {editandoId && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={cancelarEdition}
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

export default ArtistaForm;
