import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Checkout.css';

export default function Checkout() {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [finalizado, setFinalizado] = useState(false);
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
        alert('Erro ao carregar itens.');
        setCarregando(false);
      });
  }, []);

  const total = itens.reduce((acc, item) => {
    return acc + Number(item.tipo === 'compra' ? item.preco_compra : item.preco_aluguel);
  }, 0);

  const finalizarPedido = async () => {
    try {
      const res = await fetch('http://192.168.10.173:3001/api/pedidos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ itens, total }),
      });

      if (!res.ok) {
        alert('Erro ao finalizar pedido.');
        return;
      }

      setFinalizado(true);
    } catch {
      alert('Erro de conexão com o servidor.');
    }
  };

  if (finalizado) {
    return (
      <div className="checkout-container">
        <div className="checkout-sucesso">
          <span className="checkout-icone">🎉</span>
          <h2>Pedido realizado com sucesso!</h2>
          <p>Obrigado pela sua compra, {usuario?.nome?.split(' ')[0]}!</p>
         <div className="checkout-sucesso-botoes">
         <button onClick={() => navigate('/jogos')} className="btn-continuar">
          Continuar comprando
          </button>
          <button onClick={() => navigate('/jogos')} className="btn-inicio">
          Página inicial
          </button>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <header className="checkout-header">
        <h1 className="checkout-titulo">🎮 GameLand</h1>
        <button onClick={() => navigate('/carrinho')} className="btn-voltar">← Voltar</button>
      </header>

      <main className="checkout-main">
        <h2 className="checkout-subtitulo">💳 Finalizar Pedido</h2>

        {carregando ? (
          <p className="checkout-carregando">Carregando...</p>
        ) : (
          <>
            <div className="checkout-resumo">
              <h3 className="checkout-resumo-titulo">Resumo do pedido</h3>
              {itens.map((item) => (
                <div key={item.id} className="checkout-item">
                  <img src={item.imagem_url} alt={item.titulo} className="checkout-imagem" />
                  <div className="checkout-info">
                    <p className="checkout-jogo-titulo">{item.titulo}</p>
                    <span className={`checkout-tipo ${item.tipo}`}>
                      {item.tipo === 'compra' ? 'Compra' : 'Aluguel'}
                    </span>
                  </div>
                  <p className="checkout-preco">
                    R$ {Number(item.tipo === 'compra' ? item.preco_compra : item.preco_aluguel).toFixed(2)}
                  </p>
                </div>
              ))}

              <div className="checkout-total">
                <span>Total</span>
                <strong>R$ {total.toFixed(2)}</strong>
              </div>
            </div>

            <div className="checkout-pagamento">
              <h3 className="checkout-resumo-titulo">Forma de pagamento</h3>
              <div className="checkout-opcoes">
                <label className="checkout-opcao">
                  <input type="radio" name="pagamento" defaultChecked /> Cartão de crédito
                </label>
                <label className="checkout-opcao">
                  <input type="radio" name="pagamento" /> PIX
                </label>
                <label className="checkout-opcao">
                  <input type="radio" name="pagamento" /> Boleto
                </label>
              </div>
            </div>

            <button onClick={finalizarPedido} className="btn-finalizar">
              Confirmar pedido
            </button>
          </>
        )}
      </main>
    </div>
  );
}