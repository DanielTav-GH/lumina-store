import { Routes, Route } from 'react-router-dom';
import Login from './Paginas/Login';
import Cadastro from './Paginas/Cadastro';
import Home from './Paginas/Home';
import Carrinho from './Paginas/Carrinho';

import PaginasProtegidas from './PaginasProtegidas';
import PerfilProtegido from './PerfilProtegido';
import AdminProtegido from './AdminProtegido';
import Perfil from './PaginasProtegidas/Perfil';
import Admin from './PaginasProtegidas/Admin';

function App() {
  return (
    <Routes>
      <Route path='/' element={<Home/>} />
      <Route path='/Login' element={<Login/>} />
      <Route path='/Cadastro' element={<Cadastro/>} />
      <Route path='/Home' element={<Home/>} />
      <Route path='/Carrinho' element={<Carrinho/>} />

      <Route path='/Perfil' element={<PerfilProtegido><Perfil/></PerfilProtegido>} />
      <Route path='/Admin' element={<AdminProtegido><Admin/></AdminProtegido>} />
    </Routes>
  )
} 

export default App;