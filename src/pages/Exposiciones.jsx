import { useEffect, useState } from "react";
import api from "../api";

function Exposiciones() {
  const [exposiciones, setExposiciones] = useState([]);
  const [obras, setObras] = useState([]);

  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechafin, setFechaFin] = useState("");
  const [obrasSeleccionadas, setObrasSeleccionadas] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cargarDatos() {
    try {
      const resExpo = await api.get("/exposiciones/");
      const resObras = await api.get("/obras/");
      setExposiciones(resExpo.data);
      setObras(resObras.data);
    } catch (err) {
      if (!err.response) {
        setError("Error de red: no se pudo conectar con el servidor");
      } else {
        setError("No se pudieron cargar las exposiciones.");
      }
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    async function init() {
      await cargarDatos();
    }
    init();
  }, []);

  function toggleObras(id) {
    if (obrasSeleccionadas.includes(id)) {
      setObrasSeleccionadas(
        obrasSeleccionadas.filter((obraId) => obraId !== id),
      );
    } else {
      setObrasSeleccionadas([...obrasSeleccionadas, id]);
    }
  }

  async function crearExposicion(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!titulo.trim()) {
      setError("Escribe un titulo para la exposición.");
      return;
    }
    if (!fechaInicio || !fechafin) {
      setError("Debes elegir fecha de inicio y fecha de término.");
      return;
    }
    if (fechafin < fechaInicio) {
      setError(
        "La fecha de termino no puede ser anterior a la fecha de inicio.",
      );
      return;
    }
    if (obrasSeleccionadas.length === 0) {
      setError("Selecciona al menos una obra para la exposición.");
      return;
    }
    try {
      await api.post("/exposiciones/", {
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        fecha_inicio: fechaInicio,
        fecha_fin: fechafin,
        obras: obrasSeleccionadas,
      });

      setTitulo("");
      setDescripcion("");
      setFechaInicio("");
      setFechaFin("");
      setObrasSeleccionadas([]);
      setMensaje("Exposición creada correctamente.");
      cargarDatos();
    } catch (err) {
      if (!err.response) {
        setError("Error de red: no se pudo conectar con el servidor.");
      } else if (err.response.status === 400) {
        setError("Error 400: revisa los campos y el formato de las fechas.");
        console.log(err.response?.data);
      } else {
        setError("No se pudo crear la exposición.");
      }
    }
  }

  return (
    <div className="container py-4" style={{ maxWidth: "860px" }}>
      <h1 className="h3 fw-semibold mb-4">Exposiciones</h1>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h2 className="h6 fw-semibold mb-3">Nueva exposición</h2>
          <form onSubmit={crearExposicion}>
            <div className="mb-3">
              <label className="form-label">Título:</label>
              <input
                type="text"
                className="form-control"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ejemplo: Muestra de verano"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Descripción (opcional):</label>
              <textarea
                className="form-control"
                rows="3"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Descripción breve"
              ></textarea>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <label className="form-label">Fecha de inicio:</label>
                <input
                  type="date"
                  className="form-control"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label">Fecha de término:</label>
                <input
                  type="date"
                  className="form-control"
                  value={fechafin}
                  onChange={(e) => setFechaFin(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-3">
              <p className="form-label mb-2">Selecciona las obras:</p>
              <div className="row g-2">
                {obras.map((obra) => (
                  <div key={obra.id} className="col-12 col-sm-6">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`obra-${obra.id}`}
                        checked={obrasSeleccionadas.includes(obra.id)}
                        onChange={() => toggleObras(obra.id)}
                      />
                      <label
                        className="form-check-label"
                        htmlFor={`obra-${obra.id}`}
                      >
                        {obra.titulo}
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-dark px-4">
              Crear exposición
            </button>
          </form>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}

      <hr className="my-4" />

      <h2 className="h5 fw-semibold mb-3">Lista de exposiciones</h2>
      {cargando ? (
        <p className="text-muted">Cargando...</p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {exposiciones.map((expo) => (
            <div key={expo.id} className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h3 className="h5 fw-semibold mb-1">{expo.titulo}</h3>
                <p className="small text-muted mb-2">
                  Fecha: {expo.fecha_inicio} hasta {expo.fecha_fin}
                </p>
                {expo.descripcion && <p className="mb-3">{expo.descripcion}</p>}
                <p className="small fw-semibold mb-2">Obras incluidas:</p>
                <div className="d-flex flex-wrap gap-2">
                  {expo.obras.map((obra) => (
                    <span
                      key={obra.id}
                      className="badge bg-light text-dark border fw-normal px-2 py-1"
                    >
                      {obra.titulo}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Exposiciones;
