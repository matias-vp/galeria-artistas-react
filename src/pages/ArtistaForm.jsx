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
}) {
  return (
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
  );
}
export default ArtistaForm;
