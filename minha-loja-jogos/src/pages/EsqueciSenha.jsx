import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

export default function EsqueciSenha() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (dados) => {
    try {
      const res = await fetch('http://192.168.10.173:3001/api/senha/esqueci', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.mensagem || 'Erro ao enviar e-mail.');
        return;
      }

      alert('E-mail enviado! Verifique sua caixa de entrada.');
      navigate('/login');
    } catch {
      alert('Erro de conexão com o servidor.');
    }
  };

  return (
    <div className="cadastro-container">
      <form onSubmit={handleSubmit(onSubmit)} className="cadastro-form">
        <h1 className="cadastro-titulo">Esqueci minha senha</h1>
        <p className="cadastro-subtitulo">Digite seu e-mail para receber o link de redefinição</p>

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

        <button type="submit" className="btn-cadastrar" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando...' : 'Enviar link'}
        </button>

        <p className="link-login">
          Lembrou a senha? <a href="/login">Entrar</a>
        </p>
      </form>
    </div>
  );
}