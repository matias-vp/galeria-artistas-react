import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Galeria from './pages/Galeria';
import DetalleObra from './pages/DetalleObra';
import Artistas from './pages/Artistas';
import PerfilArtista from './pages/PerfilArtista';
import Exposiciones from './pages/Exposiciones';
import Categorias from './pages/Categorias';
import NuevaObra from './pages/NuevaObra';
import EditarObra from './pages/EditarObra';


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Galeria />} />
        <Route path="/obras/:id" element={<DetalleObra />} />
        <Route path="/obras/nueva" element={<NuevaObra />} />
        <Route path="/obras/:id/editar" element={<EditarObra />} />
        <Route path="/artistas" element={<Artistas />} />
        <Route path="/artistas/:id" element={<PerfilArtista />} />
        <Route path="/exposiciones" element={<Exposiciones />} />
        <Route path="/categorias" element={<Categorias />} />

      </Routes>
    </BrowserRouter>
  );
}