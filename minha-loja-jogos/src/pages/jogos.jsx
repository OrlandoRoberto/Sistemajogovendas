import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Jogos.css';
import Toast from '../Toast';

export default function Jogos() {
  const [jogos, setJogos] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [usuario, setUsuario] = useState(JSON.parse(localStorage.getItem('usuario')));
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const mostrarToast = (mensagem, tipo = 'sucesso') => {
    setToast({ mensagem, tipo });
  };

  useEffect(() => {
    fetch('http://192.168.10.173:3001/api/jogos')
      .then((res) => res.json())
      .then((data) => {
        setJogos(data);
        setCarregando(false);
      })
      .catch(() => {
        mostrarToast('Erro ao carregar jogos.', 'erro');
        setCarregando(false);
      });
  }, []);

  const jogosFiltrados = jogos.filter((jogo) =>
    jogo.titulo.toLowerCase().includes(busca.toLowerCase())
  );

  const adicionarAoCarrinho = async (jogo_id, tipo) => {
    if (!token) {
      setModalAberto(true);
      return;
    }

    try {
      const res = await fetch('http://192.168.10.173:3001/api/carrinho', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jogo_id, tipo }),
      });

      const data = await res.json();

      if (!res.ok) {
        mostrarToast(data.mensagem || 'Erro ao adicionar ao carrinho.', 'erro');
        return;
      }

      mostrarToast(`${tipo === 'compra' ? 'Compra' : 'Aluguel'} adicionado ao carrinho!`, 'sucesso');
    } catch {
      mostrarToast('Erro de conexão com o servidor.', 'erro');
    }
  };

  const sair = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
    navigate('/jogos');
  };

  return (
    <div className="jogos-container">
      {toast && (
        <Toast
          mensagem={toast.mensagem}
          tipo={toast.tipo}
          onClose={() => setToast(null)}
        />
      )}

      <header className="jogos-header">
        <h1 className="jogos-titulo">🎮 GameLand</h1>
        <div className="jogos-busca">
          <input
            type="text"
            placeholder="Buscar jogos..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="input-busca"
          />
        </div>
        <div className="jogos-usuario">
          {token ? (
            <>
              <button onClick={() => navigate('/perfil')} className="btn-perfil">
             👤 {usuario?.nome?.split(' ')[0]}
             </button>
              <button onClick={() => navigate('/biblioteca')} className="btn-pedidos">🎮 Biblioteca</button>
              <button onClick={() => navigate('/pedidos')} className="btn-pedidos">📦 Meus Pedidos</button>
              <button onClick={() => navigate('/carrinho')} className="btn-carrinho">🛒 Carrinho</button>
              <button onClick={sair} className="btn-sair">Sair</button>
            </>
          ) : (
            <>
              <button onClick={() => navigate('/login')} className="btn-carrinho">Entrar</button>
              <button onClick={() => navigate('/cadastro')} className="btn-sair">Criar conta</button>
            </>
          )}
        </div>
      </header>

      <main className="jogos-main">
        {carregando ? (
          <p className="jogos-carregando">Carregando jogos...</p>
        ) : (
          <>
            {jogosFiltrados.length === 0 ? (
              <div className="jogos-nao-encontrado">
                <p>Nenhum jogo encontrado para "<strong>{busca}</strong>"</p>
              </div>
            ) : (
              <div className="jogos-grid">
                {jogosFiltrados.map((jogo) => (
                  <div key={jogo.id} className="jogo-card">
                    <img src={jogo.imagem_url} alt={jogo.titulo} className="jogo-imagem" />
                    <div className="jogo-info">
                      <h2 className="jogo-titulo">{jogo.titulo}</h2>
                      <p className="jogo-descricao">{jogo.descricao}</p>
                      <span className="jogo-genero">{jogo.genero}</span>
                      <div className="jogo-precos">
                        <span className="preco-compra">Comprar: R$ {Number(jogo.preco_compra).toFixed(2)}</span>
                        <span className="preco-aluguel">Alugar: R$ {Number(jogo.preco_aluguel).toFixed(2)}</span>
                      </div>
                      <div className="jogo-botoes">
                        <button className="btn-comprar" onClick={() => adicionarAoCarrinho(jogo.id, 'compra')}>Comprar</button>
                        <button className="btn-alugar" onClick={() => adicionarAoCarrinho(jogo.id, 'aluguel')}>Alugar</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {modalAberto && (
        <div className="modal-overlay" onClick={() => setModalAberto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-titulo">Acesso necessário</h2>
            <p className="modal-texto">Para comprar ou alugar jogos, você precisa ter uma conta.</p>
            <div className="modal-botoes">
              <button onClick={() => navigate('/cadastro')} className="modal-btn-cadastro">
                Criar conta
              </button>
              <button onClick={() => navigate('/login')} className="modal-btn-login">
                Já tenho conta
              </button>
            </div>
            <button onClick={() => setModalAberto(false)} className="modal-fechar">✕</button>
          </div>
        </div>
      )}
    </div>
  );
}