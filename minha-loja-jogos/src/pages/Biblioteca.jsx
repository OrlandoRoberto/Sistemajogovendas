import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Biblioteca.css';

export default function Biblioteca() {
  const [comprados, setComprados] = useState([]);
  const [alugados, setAlugados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [jogoAtivo, setJogoAtivo] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    fetch('http://192.168.10.173:3001/api/biblioteca', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setComprados(data.filter((j) => j.tipo === 'compra'));
        setAlugados(data.filter((j) => j.tipo === 'aluguel'));
        setCarregando(false);
      })
      .catch(() => {
        alert('Erro ao carregar biblioteca.');
        setCarregando(false);
      });
  }, []);

  const jogar = (jogo) => {
    setJogoAtivo(jogo);
  };

  return (
    <div className="biblioteca-container">
      <header className="biblioteca-header">
        <h1 className="biblioteca-titulo">GameLand</h1>
        <div className="biblioteca-nav">
          <button onClick={() => navigate('/jogos')} className="btn-voltar">Voltar</button>
          <span className="biblioteca-usuario">Ola, {usuario?.nome?.split(' ')[0]}!</span>
        </div>
      </header>

      <main className="biblioteca-main">
        <h2 className="biblioteca-subtitulo">Minha Biblioteca</h2>

        {carregando ? (
          <p className="biblioteca-carregando">Carregando biblioteca...</p>
        ) : comprados.length === 0 && alugados.length === 0 ? (
          <div className="biblioteca-vazio">
            <p>Sua biblioteca esta vazia!</p>
            <button onClick={() => navigate('/jogos')} className="btn-explorar">
              Explorar jogos
            </button>
          </div>
        ) : (
          <>
            {comprados.length > 0 && (
              <section className="biblioteca-secao">
                <h3 className="biblioteca-secao-titulo">Jogos Comprados</h3>
                <div className="biblioteca-grid">
                  {comprados.map((jogo, index) => (
                    <div key={index} className="biblioteca-card">
                      <img src={jogo.imagem_url} alt={jogo.titulo} className="biblioteca-imagem" />
                      <div className="biblioteca-info">
                        <h4 className="biblioteca-jogo-titulo">{jogo.titulo}</h4>
                        <span className="biblioteca-badge compra">Comprado</span>
                        <button onClick={() => jogar(jogo)} className="btn-jogar">Jogar</button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {alugados.length > 0 && (
              <section className="biblioteca-secao">
                <h3 className="biblioteca-secao-titulo">Jogos Alugados</h3>
                <div className="biblioteca-grid">
                  {alugados.map((jogo, index) => (
                    <div key={index} className="biblioteca-card">
                      <img src={jogo.imagem_url} alt={jogo.titulo} className="biblioteca-imagem" />
                      <div className="biblioteca-info">
                        <h4 className="biblioteca-jogo-titulo">{jogo.titulo}</h4>
                        <span className="biblioteca-badge aluguel">Alugado</span>
                        <span className="biblioteca-expiracao">
                      Expira em: 25/05/2026
                        </span>
                        <button onClick={() => jogar(jogo)} className="btn-jogar">Jogar</button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {jogoAtivo && (
        <div className="modal-overlay" onClick={() => setJogoAtivo(null)}>
          <div className="modal-jogar" onClick={(e) => e.stopPropagation()}>
            <img src={jogoAtivo.imagem_url} alt={jogoAtivo.titulo} className="modal-jogar-imagem" />
            <h2 className="modal-jogar-titulo">{jogoAtivo.titulo}</h2>
            <div className="modal-jogar-loading">
              <div className="loading-bar">
                <div className="loading-progress"></div>
              </div>
              <p>Iniciando {jogoAtivo.titulo}...</p>
            </div>
            <button onClick={() => setJogoAtivo(null)} className="modal-fechar">X</button>
          </div>
        </div>
      )}
    </div>
  );
}