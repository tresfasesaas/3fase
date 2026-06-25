import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function App() {
  const [autenticado, setAutenticado] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    setAutenticado(!!token);
    setCarregando(false);
  }, []);

  if (carregando) return <div>Carregando...</div>;

  return autenticado ? <Dashboard /> : <Login />;
}

export default App;
