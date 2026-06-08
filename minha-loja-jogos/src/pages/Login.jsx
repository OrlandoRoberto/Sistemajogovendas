import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ mode: 'onChange' });

  const onSubmit = async (dados) => {
    try {
      const res = await fetch('http://192.168.10.173:3001/api/usuarios/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });

      if (!res.ok) {
        const erro = await res.json();
        alert(erro.mensagem || 'E-mail ou senha incorretos.');
        return;
      }

      const { token, usuario } = await res.json();

      localStorage.setItem('token', token);
      localStorage.setItem('usuario', JSON.stringify(usuario));

      navigate('/jogos');
    } catch (err) {
      alert('Erro de conexão com o servidor. Verifique se o backend está rodando.');
    }
  };

  return (
    <div className="login-container">
      <header className="login-header">
        <h1 className="login-logo">🎮 GameLand</h1>
        <button onClick={() => navigate('/jogos')} className="btn-voltar-login">← Voltar</button>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="login-form">
        <h1 className="login-titulo">Entrar</h1>
        <p className="login-subtitulo">Acesse sua conta para explorar o catálogo de jogos</p>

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
            placeholder="Sua senha"
            {...register('senha', {
              required: 'Senha é obrigatória',
              minLength: { value: 8, message: 'Mínimo 8 caracteres' },
            })}
            className={errors.senha ? 'input-erro' : ''}
          />
          {errors.senha && <span className="mensagem-erro">{errors.senha.message}</span>}
        </div>

        <button type="submit" className="btn-entrar" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>

        <p className="link-cadastro">
          Não tem conta? <a href="/cadastro">Criar conta</a>
        </p>
       <p className="link-cadastro">
  <a href="/esqueci-senha">Esqueci minha senha</a>
</p>
<p className="link-cadastro">
  <a href="/recuperar-conta">Recuperar conta</a>
</p>
      </form>
    </div>
  );
}