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
    <form onSubmit={guardarArtista} noValidate>
      <h2>{editandoId ? "Editando artista" : "Nuevo artista"}</h2>

      <div>
        <label>Nombre</label>
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        {errores.nombre && (
          <small style={{ color: "red", display: "block" }}>
            {errores.nombre[0]}
          </small>
        )}
      </div>
      <div>
        <label>Biografia</label>
        <textarea
          value={biografia}
          onChange={(e) => setBiografia(e.target.value)}
        ></textarea>
        {errores.biografia && (
          <small style={{ color: "red", display: "block" }}>
            {errores.biografia[0]}
          </small>
        )}
      </div>
      <div>
        <label>Contacto</label>
        <input
          type="email"
          value={contacto}
          onChange={(e) => setContacto(e.target.value)}
        />
        {errores.contacto && (
          <small style={{ color: "red", display: "block" }}>
            {errores.contacto[0]}
          </small>
        )}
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
        {errores.imagen && (
          <small style={{ color: "red", display: "block" }}>
            {errores.imagen[0]}
          </small>
        )}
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
  );
}
export default ArtistaForm;
