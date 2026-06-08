import { useEffect } from 'react';
import './Toast.css';

export default function Toast({ mensagem, tipo, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast toast-${tipo}`}>
      <span className="toast-icone">
        {tipo === 'sucesso' ? '✓' : tipo === 'erro' ? '✕' : 'ℹ'}
      </span>
      <div className="toast-conteudo">
        <p className="toast-titulo">GameLand</p>
        <p className="toast-mensagem">{mensagem}</p>
      </div>
      <button className="toast-fechar" onClick={onClose}>✕</button>
    </div>
  );
}