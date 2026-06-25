import { useState, useEffect } from 'react';

const API = 'http://localhost:3000';

export default function Dashboard() {
  const [processos, setProcessos] = useState([]);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [carregando, setCarregando] = useState(false);
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  useEffect(() => {
    carregarProcessos();
  }, []);

  const carregarProcessos = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API}/api/v1/processos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProcessos(data.processos);
    } catch (erro) {
      console.error('Erro:', erro);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arquivo) return;

    setCarregando(true);
    const formData = new FormData();
    formData.append('file', arquivo);

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API}/api/v1/processos/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      alert('Upload sucesso! ID: ' + data.processoId);
      setArquivo(null);
      carregarProcessos();
    } catch (erro) {
      console.error('Erro:', erro);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = '/';
            }}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Sair
          </button>
        </div>

        <p className="text-gray-600 mb-8">Bem-vindo, {usuario.nome}!</p>

        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <h2 className="text-xl font-bold mb-4">Novo Processo</h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <input
              type="file"
              onChange={(e) => setArquivo(e.target.files?.[0] || null)}
              className="block w-full"
              accept=".txt,.pdf,.xlsx"
            />
            <button
              type="submit"
              disabled={!arquivo || carregando}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {carregando ? 'Enviando...' : 'Enviar'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-xl font-bold mb-4">Processos</h2>
          {processos.length === 0 ? (
            <p className="text-gray-500">Nenhum processo ainda</p>
          ) : (
            <div className="space-y-4">
              {processos.map((p: any) => (
                <div key={p.id} className="border p-4 rounded hover:bg-gray-50">
                  <p className="font-bold">{p.numeroProcesso}</p>
                  <p className="text-sm text-gray-600">
                    {p.tribunal} - {p.areaDireito}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{p.status}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
