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
    cargarDatos();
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
    <div>
      <h1>Exposiciones</h1>
      <form onSubmit={crearExposicion}>
        <div>
          <label>Título:</label>
          <br />
          <input
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ejemplo: Muestra de verano"
          />
        </div>
        <div>
          <label>Descripción (opcional):</label>
          <br />
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Descripción breve"
          ></textarea>
        </div>
        <div>
          <label>Fecha de inicio:</label>
          <br />
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
          />
        </div>
        <div>
          <label>Fecha de término:</label>
          <br />
          <input
            type="date"
            value={fechafin}
            onChange={(e) => setFechaFin(e.target.value)}
          />
        </div>
        <div>
          <p>Selecciona las obras:</p>
          {obras.map((obra) => (
            <label key={obra.id} style={{ display: "block" }}>
              <input
                type="checkbox"
                checked={obrasSeleccionadas.includes(obra.id)}
                onChange={() => toggleObras(obra.id)}
              />
              {obra.titulo}
            </label>
          ))}
        </div>
        <br />
        <button type="submit"> Crear exposición</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {mensaje && <p style={{ color: "green" }}>{mensaje}</p>}

      <hr />
      <h2>Lista de exposiciones</h2>
      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <div>
          {exposiciones.map((expo) => (
            <div key={expo.id}>
              <h3>{expo.titulo}</h3>
              {expo.descripcion && <p>{expo.descripcion}</p>}
              <p>
                fecha: {expo.fecha_inicio} hasta {expo.fecha_fin}
              </p>
              <p>Obras incluidas:</p>
              <ul>
                {expo.obras.map((obra) => (
                  <li key={obra.id}>{obra.titulo}</li>
                ))}
              </ul>
              <hr />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default Exposiciones;
