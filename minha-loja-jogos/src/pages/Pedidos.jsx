import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Pedidos.css';

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    fetch('http://192.168.10.173:3001/api/pedidos', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setPedidos(data);
        setCarregando(false);
      })
      .catch(() => {
        alert('Erro ao carregar pedidos.');
        setCarregando(false);
      });
  }, []);

  return (
    <div className="pedidos-container">
      <header className="pedidos-header">
        <h1 className="pedidos-titulo">🎮 GameLand</h1>
        <div className="pedidos-nav">
          <button onClick={() => navigate('/jogos')} className="btn-voltar">← Voltar</button>
          <span className="pedidos-usuario">Olá, {usuario?.nome?.split(' ')[0]}!</span>
        </div>
      </header>

      <main className="pedidos-main">
        <h2 className="pedidos-subtitulo">📦 Meus Pedidos</h2>

        {carregando ? (
          <p className="pedidos-carregando">Carregando pedidos...</p>
        ) : pedidos.length === 0 ? (
          <div className="pedidos-vazio">
            <p>Você ainda não fez nenhum pedido!</p>
            <button onClick={() => navigate('/jogos')} className="btn-explorar">
              Explorar jogos
            </button>
          </div>
        ) : (
          <div className="pedidos-lista">
            {pedidos.map((pedido) => (
              <div key={pedido.id} className="pedido-card">
                <div className="pedido-topo">
                  <div>
                    <span className="pedido-numero">Pedido #{pedido.id}</span>
                    <span className="pedido-data">
                      {new Date(pedido.criado_em).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <div className="pedido-direita">
                    <span className="pedido-status pago">✓ Pago</span>
                    <span className="pedido-total">R$ {Number(pedido.total).toFixed(2)}</span>
                  </div>
                </div>

                <div className="pedido-itens">
                  {pedido.itens.map((item, index) => (
                    <div key={index} className="pedido-item">
                      <img src={item.imagem_url} alt={item.titulo} className="pedido-imagem" />
                      <div className="pedido-info">
                        <p className="pedido-jogo-titulo">{item.titulo}</p>
                        <span className={`pedido-tipo ${item.tipo}`}>
                          {item.tipo === 'compra' ? 'Compra' : 'Aluguel'}
                        </span>
                      </div>
                      <p className="pedido-preco">R$ {Number(item.preco).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}