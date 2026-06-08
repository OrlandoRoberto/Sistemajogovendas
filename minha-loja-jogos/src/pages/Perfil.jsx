import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Perfil.css';
import Toast from '../Toast';

export default function Perfil() {
  const [usuario, setUsuario] = useState(null);
  const [modalExcluir, setModalExcluir] = useState(false);
  const [senhaConfirmacao, setSenhaConfirmacao] = useState('');
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  const mostrarToast = (mensagem, tipo = 'sucesso') => {
    setToast({ mensagem, tipo });
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    fetch('http://192.168.10.173:3001/api/usuarios/perfil', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setUsuario(data))
      .catch(() => mostrarToast('Erro ao carregar perfil.', 'erro'));
  }, []);

  const excluirConta = async () => {
    if (!senhaConfirmacao) {
      mostrarToast('Digite sua senha para confirmar.', 'erro');
      return;
    }

    try {
      const res = await fetch('http://192.168.10.173:3001/api/usuarios/excluir', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ senha: senhaConfirmacao }),
      });

      const data = await res.json();

      if (!res.ok) {
        mostrarToast(data.mensagem || 'Erro ao excluir conta.', 'erro');
        return;
      }

      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      navigate('/cadastro');
    } catch {
      mostrarToast('Erro de conexão com o servidor.', 'erro');
    }
  };

  return (
    <div className="perfil-container">
      {toast && (
        <Toast mensagem={toast.mensagem} tipo={toast.tipo} onClose={() => setToast(null)} />
      )}

      <header className="perfil-header">
        <h1 className="perfil-titulo">🎮 GameLand</h1>
        <button onClick={() => navigate('/jogos')} className="btn-voltar">← Voltar</button>
      </header>

      <main className="perfil-main">
        <h2 className="perfil-subtitulo">👤 Meu Perfil</h2>

        {usuario && (
          <>
            <div className="perfil-card">
              <div className="perfil-avatar">
                {usuario.nome?.charAt(0).toUpperCase()}
              </div>
              <div className="perfil-dados">
                <div className="perfil-campo">
                  <span className="perfil-label">Nome</span>
                  <span className="perfil-valor">{usuario.nome}</span>
                </div>
                <div className="perfil-campo">
                  <span className="perfil-label">E-mail</span>
                  <span className="perfil-valor">{usuario.email}</span>
                </div>
                <div className="perfil-campo">
                  <span className="perfil-label">CPF</span>
                  <span className="perfil-valor">
                    {usuario.cpf?.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}
                  </span>
                </div>
                <div className="perfil-campo">
                  <span className="perfil-label">Membro desde</span>
                  <span className="perfil-valor">
                    {new Date(usuario.criado_em).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
            </div>

            <div className="perfil-acoes">
              <button onClick={() => navigate('/esqueci-senha')} className="btn-alterar-senha">
                🔑 Alterar senha
              </button>
              <button onClick={() => setModalExcluir(true)} className="btn-excluir-conta">
                🗑 Excluir minha conta
              </button>
            </div>
          </>
        )}
      </main>

      {modalExcluir && (
        <div className="modal-overlay" onClick={() => setModalExcluir(false)}>
          <div className="modal-excluir" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-excluir-titulo">Excluir conta</h2>
            <p className="modal-excluir-texto">
              Esta ação é irreversível! Todos os seus dados, pedidos e biblioteca serão apagados.
            </p>
            <p className="modal-excluir-texto">Digite sua senha para confirmar:</p>
            <input
              type="password"
              placeholder="Sua senha"
              value={senhaConfirmacao}
              onChange={(e) => setSenhaConfirmacao(e.target.value)}
              className="modal-excluir-input"
            />
            <div className="modal-excluir-botoes">
              <button onClick={excluirConta} className="btn-confirmar-excluir">
                Excluir conta
              </button>
              <button onClick={() => setModalExcluir(false)} className="btn-cancelar">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}