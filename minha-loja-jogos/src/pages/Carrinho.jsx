import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Carrinho.css';

export default function Carrinho() {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    fetch('http://192.168.10.173:3001/api/carrinho', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setItens(data);
        setCarregando(false);
      })
      .catch(() => {
        alert('Erro ao carregar carrinho.');
        setCarregando(false);
      });
  }, []);

  const removerItem = async (id) => {
    try {
      await fetch(`http://192.168.10.173:3001/api/carrinho/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setItens(itens.filter((item) => item.id !== id));
    } catch {
      alert('Erro ao remover item.');
    }
  };

  const total = itens.reduce((acc, item) => {
    return acc + Number(item.tipo === 'compra' ? item.preco_compra : item.preco_aluguel);
  }, 0);

  return (
    <div className="carrinho-container">
      <header className="carrinho-header">
        <h1 className="carrinho-titulo">🎮 GameLand</h1>
        <div className="carrinho-nav">
          <button onClick={() => navigate('/jogos')} className="btn-voltar">← Voltar</button>
          <span className="carrinho-usuario">Olá, {usuario?.nome?.split(' ')[0]}!</span>
        </div>
      </header>

      <main className="carrinho-main">
        <h2 className="carrinho-subtitulo">🛒 Meu Carrinho</h2>

        {carregando ? (
          <p className="carrinho-carregando">Carregando...</p>
        ) : itens.length === 0 ? (
          <div className="carrinho-vazio">
            <p>Seu carrinho está vazio!</p>
            <button onClick={() => navigate('/jogos')} className="btn-explorar">
              Explorar jogos
            </button>
          </div>
        ) : (
          <>
            <div className="carrinho-lista">
              {itens.map((item) => (
                <div key={item.id} className="carrinho-item">
                  <img src={item.imagem_url} alt={item.titulo} className="carrinho-imagem" />
                  <div className="carrinho-info">
                    <h3 className="carrinho-jogo-titulo">{item.titulo}</h3>
                    <span className={`carrinho-tipo ${item.tipo}`}>
                      {item.tipo === 'compra' ? 'Compra' : 'Aluguel'}
                    </span>
                    <p className="carrinho-preco">
                      R$ {Number(item.tipo === 'compra' ? item.preco_compra : item.preco_aluguel).toFixed(2)}
                    </p>
                  </div>
                  <button onClick={() => removerItem(item.id)} className="btn-remover">✕</button>
                </div>
              ))}
            </div>

            <div className="carrinho-rodape">
              <p className="carrinho-total">Total: <strong>R$ {total.toFixed(2)}</strong></p>
              <button onClick={() => navigate('/checkout')} className="btn-finalizar">
                Finalizar compra
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}