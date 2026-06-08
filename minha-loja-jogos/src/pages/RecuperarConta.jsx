import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import './RecuperarConta.css';

export default function RecuperarConta() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (dados) => {
    try {
      const res = await fetch('http://192.168.10.173:3001/api/usuarios/recuperar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.mensagem || 'Erro ao recuperar conta.');
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));

      alert('Conta reativada com sucesso!');
      navigate('/jogos');
    } catch {
      alert('Erro de conexão com o servidor.');
    }
  };

  return (
    <div className="recuperar-container">
      <header className="recuperar-header">
        <h1 className="recuperar-logo">🎮 GameLand</h1>
        <button onClick={() => navigate('/login')} className="btn-voltar-recuperar">← Voltar</button>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="recuperar-form">
        <h1 className="recuperar-titulo">Recuperar conta</h1>
        <p className="recuperar-subtitulo">Digite seu e-mail e senha para reativar sua conta</p>

        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            placeholder="joao@email.com"
            {...register('email', {
              required: 'E-mail é obrigatório',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'E-mail inválido',
              },
            })}
            className={errors.email ? 'input-erro' : ''}
          />
          {errors.email && <span className="mensagem-erro">{errors.email.message}</span>}
        </div>

        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            placeholder="Sua senha antiga"
            {...register('senha', {
              required: 'Senha é obrigatória',
              minLength: { value: 8, message: 'Mínimo 8 caracteres' },
            })}
            className={errors.senha ? 'input-erro' : ''}
          />
          {errors.senha && <span className="mensagem-erro">{errors.senha.message}</span>}
        </div>

        <button type="submit" className="btn-recuperar" disabled={isSubmitting}>
          {isSubmitting ? 'Reativando...' : 'Reativar conta'}
        </button>

        <p className="link-esqueci">
          Não lembra a senha? <a href="/esqueci-senha">Recuperar senha</a>
        </p>
      </form>
    </div>
  );
}