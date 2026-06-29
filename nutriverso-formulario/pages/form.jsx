import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, LogOut, Lock } from 'lucide-react';

const FormularioNutriverso = () => {
  const [formData, setFormData] = useState({
    setor: '',
    nome: '',
    categoria: '',
    duvida: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [responses, setResponses] = useState([]);
  const [showResponses, setShowResponses] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const setores = [
    'Engenharia',
    'TI',
    'Facilities',
    'Qualidade',
    'Assuntos Regulatórios',
    'Jurídico',
    'Financeiro',
    'Produção',
    'Logística',
    'Compras',
    'P&D',
    'Segurança Patrimonial'
  ];

  const categorias = [
    'Equipamentos e Máquinas',
    'Utilities (água, ar, energia)',
    'Documentação Técnica',
    'Qualificação e Validação',
    'Cronograma e Fases',
    'Integração entre Setores',
    'Regulatório e Compliance',
    'Outra'
  ];

  // SENHA ADMIN - ALTERE PARA UMA SENHA SEGURA
  const ADMIN_PASSWORD = 'Nutriverso2025';

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginPassword === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setLoginPassword('');
      setLoginError('');
    } else {
      setLoginError('Senha incorreta');
      setLoginPassword('');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setShowResponses(false);
  };

  // Carregar respostas do storage
  useEffect(() => {
    const loadResponses = async () => {
      try {
        const result = await window.storage.get('nutiverso-forms');
        if (result?.value) {
          setResponses(JSON.parse(result.value));
        }
      } catch (error) {
        console.log('Storage not available or empty');
      }
    };
    loadResponses();
  }, []);

  // Salvar respostas no storage
  const saveResponses = async (newResponses) => {
    try {
      await window.storage.set('nutiverso-forms', JSON.stringify(newResponses));
    } catch (error) {
      console.log('Could not save to storage');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.setor || !formData.duvida) {
      alert('Por favor, preencha Setor e Dúvida/Questão');
      return;
    }

    const newResponse = {
      id: Date.now(),
      ...formData,
      timestamp: new Date().toLocaleString('pt-BR')
    };

    const updatedResponses = [...responses, newResponse];
    setResponses(updatedResponses);
    saveResponses(updatedResponses);

    setFormData({
      setor: '',
      nome: '',
      categoria: '',
      duvida: ''
    });

    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const deleteResponse = (id) => {
    const updatedResponses = responses.filter(r => r.id !== id);
    setResponses(updatedResponses);
    saveResponses(updatedResponses);
  };

  const downloadCSV = () => {
    const headers = ['Data/Hora', 'Setor', 'Nome', 'Categoria', 'Dúvida'];
    const rows = responses.map(r => [
      r.timestamp,
      r.setor,
      r.nome || '-',
      r.categoria || '-',
      `"${r.duvida}"`
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'Nutriverso_Duvidas.csv');
    link.click();
  };

  // Tela de Login Modal
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Projeto Nutriverso</h1>
            <p className="text-slate-300 text-lg">Formulário de Dúvidas e Questões</p>
            <div className="h-1 w-24 bg-blue-500 mt-4 rounded"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Formulário */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-xl p-8">
                {submitted && (
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-green-900">Dúvida recebida!</p>
                      <p className="text-sm text-green-700">Obrigado por contribuir.</p>
                    </div>
                  </div>
                )}

                {/* Setor */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Setor *
                  </label>
                  <select
                    name="setor"
                    value={formData.setor}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Selecione seu setor</option>
                    {setores.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Nome */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nome (opcional)
                  </label>
                  <input
                    type="text"
                    name="nome"
                    value={formData.nome}
                    onChange={handleChange}
                    placeholder="Seu nome"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Categoria */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Categoria (opcional)
                  </label>
                  <select
                    name="categoria"
                    value={formData.categoria}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione uma categoria</option>
                    {categorias.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Dúvida */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Sua Dúvida ou Questão *
                  </label>
                  <textarea
                    name="duvida"
                    value={formData.duvida}
                    onChange={handleChange}
                    placeholder="Descreva sua dúvida de forma clara e detalhada..."
                    rows="5"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-normal"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200"
                >
                  Enviar Dúvida
                </button>

                <p className="text-xs text-gray-500 mt-4 text-center">
                  * Campos obrigatórios
                </p>
              </form>
            </div>

            {/* Painel Lateral - Login Admin */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-xl p-6 sticky top-6">
                <div className="flex items-center gap-2 mb-4">
                  <Lock className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-gray-800">Acesso Admin</h3>
                </div>

                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-2">
                      Senha Admin
                    </label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        setLoginError('');
                      }}
                      placeholder="Digite a senha"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>

                  {loginError && (
                    <div className="p-2 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-xs text-red-600 font-semibold">{loginError}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-sm transition duration-200"
                  >
                    Acessar Painel
                  </button>
                </form>

                <div className="mt-6 p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-700">
                    <span className="font-semibold">Respondentes:</span> Apenas preencha o formulário. Sua resposta será registrada.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // TELA ADMIN - Mostrada após login bem-sucedido
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header com Logout */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Projeto Nutriverso</h1>
            <p className="text-slate-300 text-lg">🔐 Painel Admin - Análise de Respostas</p>
            <div className="h-1 w-24 bg-green-500 mt-4 rounded"></div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Painel de Estatísticas */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 Estatísticas em Tempo Real</h2>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-3xl font-bold text-blue-600">{responses.length}</p>
                  <p className="text-sm text-gray-600">Total de Respostas</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-3xl font-bold text-green-600">
                    {new Set(responses.map(r => r.setor)).size}
                  </p>
                  <p className="text-sm text-gray-600">Setores que Responderam</p>
                </div>
              </div>

              {responses.length > 0 && (
                <>
                  <h3 className="font-semibold text-gray-800 mb-4">Respostas por Setor</h3>
                  <div className="space-y-2 mb-8">
                    {setores.map(s => {
                      const count = responses.filter(r => r.setor === s).length;
                      return count > 0 ? (
                        <div key={s} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{s}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${(count / responses.length) * 100}%` }}
                              ></div>
                            </div>
                            <span className="font-semibold text-gray-900 w-6 text-right">{count}</span>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>

                  <h3 className="font-semibold text-gray-800 mb-4">Respostas por Categoria</h3>
                  <div className="space-y-2">
                    {categorias.map(c => {
                      const count = responses.filter(r => r.categoria === c).length;
                      return count > 0 ? (
                        <div key={c} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{c}</span>
                          <span className="font-semibold text-gray-900">{count}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Painel Lateral - Ações */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-xl p-6 sticky top-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-800">Ações</h3>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <p className="text-3xl font-bold text-blue-600">{responses.length}</p>
                <p className="text-sm text-gray-600">dúvidas recebidas</p>
              </div>

              {responses.length > 0 && (
                <>
                  <button
                    onClick={downloadCSV}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg text-sm transition duration-200 mb-3"
                  >
                    📥 Download CSV
                  </button>

                  <button
                    onClick={() => setShowResponses(!showResponses)}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 rounded-lg text-sm transition duration-200"
                  >
                    {showResponses ? '👁️ Ocultar Respostas' : '👁️ Ver Todas'}
                  </button>
                </>
              )}

              <div className="mt-6 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-xs font-semibold text-yellow-700 mb-1">⚠️ Aviso:</p>
                <p className="text-xs text-yellow-600">
                  Você está acessando dados sensíveis. Guarde a senha com cuidado.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Respostas - Apenas Admin */}
        {showResponses && responses.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 Todas as Dúvidas Recebidas</h2>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {responses.map(response => (
                <div key={response.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-gray-900">{response.setor}</p>
                      <p className="text-xs text-gray-500">{response.timestamp}</p>
                    </div>
                    <button
                      onClick={() => deleteResponse(response.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Deletar
                    </button>
                  </div>

                  {response.nome && (
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold">Responsável:</span> {response.nome}
                    </p>
                  )}

                  {response.categoria && (
                    <p className="text-sm text-blue-600 mt-1">
                      <span className="font-semibold">Categoria:</span> {response.categoria}
                    </p>
                  )}

                  <p className="text-sm text-gray-700 mt-3 p-3 bg-gray-100 rounded">
                    {response.duvida}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FormularioNutriverso;