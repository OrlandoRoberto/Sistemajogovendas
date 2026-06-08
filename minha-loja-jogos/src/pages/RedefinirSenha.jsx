import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function RedefinirSenha() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const senhaAtual = watch('novaSenha');

  const onSubmit = async (dados) => {
    try {
      const res = await fetch('http://192.168.10.173:3001/api/senha/redefinir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, novaSenha: dados.novaSenha }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.mensagem || 'Erro ao redefinir senha.');
        return;
      }

      alert('Senha redefinida com sucesso!');
      navigate('/login');
    } catch {
      alert('Erro de conexão com o servidor.');
    }
  };

  return (
    <div className="cadastro-container">
      <form onSubmit={handleSubmit(onSubmit)} className="cadastro-form">
        <h1 className="cadastro-titulo">Nova senha</h1>
        <p className="cadastro-subtitulo">Digite e confirme sua nova senha</p>

        <div className="campo">
          <label htmlFor="novaSenha">Nova senha</label>
          <input
            id="novaSenha"
            type="password"
            placeholder="Mínimo 8 caracteres"
            {...register('novaSenha', {
              required: 'Senha é obrigatória',
              minLength: { value: 8, message: 'Mínimo 8 caracteres' },
              validate: {
                temNumero: (v) => /[0-9]/.test(v) || 'Inclua ao menos um número',
                temMaiuscula: (v) => /[A-Z]/.test(v) || 'Inclua ao menos uma letra maiúscula',
              },
            })}
            className={errors.novaSenha ? 'input-erro' : ''}
          />
          {errors.novaSenha && <span className="mensagem-erro">{errors.novaSenha.message}</span>}
        </div>

        <div className="campo">
          <label htmlFor="confirmarSenha">Confirmar senha</label>
          <input
            id="confirmarSenha"
            type="password"
            placeholder="Repita a nova senha"
            {...register('confirmarSenha', {
              required: 'Confirmação é obrigatória',
              validate: (v) => v === senhaAtual || 'As senhas não coincidem',
            })}
            className={errors.confirmarSenha ? 'input-erro' : ''}
          />
          {errors.confirmarSenha && <span className="mensagem-erro">{errors.confirmarSenha.message}</span>}
        </div>

        <button type="submit" className="btn-cadastrar" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar nova senha'}
        </button>
      </form>
    </div>
  );
}