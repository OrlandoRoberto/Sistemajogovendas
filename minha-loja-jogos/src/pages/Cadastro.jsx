import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import './Cadastro.css';

// Validação matemática do CPF (algoritmo oficial)
function validarCPF(cpf) {
  cpf = cpf.replace(/\D/g, '');
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += parseInt(cpf[i]) * (10 - i);
  let resto = soma % 11 < 2 ? 0 : 11 - (soma % 11);
  if (parseInt(cpf[9]) !== resto) return false;
  soma = 0;
  for (let i = 0; i < 10; i++) soma += parseInt(cpf[i]) * (11 - i);
  resto = soma % 11 < 2 ? 0 : 11 - (soma % 11);
  return parseInt(cpf[10]) === resto;
}

function calcularIdade(dataNasc) {
  return (new Date() - new Date(dataNasc)) / (365.25 * 24 * 60 * 60 * 1000);
}

// Máscara automática de CPF: 000.000.000-00
function mascaraCPF(valor) {
  return valor
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export default function Cadastro() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ mode: 'onChange' });

  const senhaAtual = watch('senha');

  // Aplica máscara no campo CPF enquanto digita
  const handleCPF = (e) => {
    const formatado = mascaraCPF(e.target.value);
    setValue('cpf', formatado, { shouldValidate: true });
  };

  const onSubmit = async (dados) => {
    try {
      const res = await fetch('http://192.168.10.173:3001/api/usuarios/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });

      if (!res.ok) {
        const erro = await res.json();
        alert(erro.mensagem || 'Erro ao cadastrar. Tente novamente.');
        return;
      }

      alert('Cadastro realizado com sucesso!');
      navigate('/login');
    } catch (err) {
      alert('Erro de conexão com o servidor. Verifique se o backend está rodando.');
    }
  };

  return (
    <div className="cadastro-container">
      <header className="cadastro-header">
        <h1 className="cadastro-logo">🎮 GameLand</h1>
        <button onClick={() => navigate('/jogos')} className="btn-voltar-cadastro">← Voltar</button>
      </header>
      <form onSubmit={handleSubmit(onSubmit)} className="cadastro-form">
        <h1 className="cadastro-titulo">Criar conta</h1>
        <p className="cadastro-subtitulo">Preencha os dados para acessar o catálogo de jogos</p>

        {/* Nome */}
        <div className="campo">
          <label htmlFor="nome">Nome completo</label>
          <input
            id="nome"
            type="text"
            placeholder="Ex: João Silva"
            {...register('nome', {
              required: 'Nome é obrigatório',
              minLength: { value: 3, message: 'Mínimo 3 caracteres' },
            })}
            className={errors.nome ? 'input-erro' : ''}
          />
          {errors.nome && <span className="mensagem-erro">{errors.nome.message}</span>}
        </div>

        {/* CPF */}
        <div className="campo">
          <label htmlFor="cpf">CPF</label>
          <input
            id="cpf"
            type="text"
            placeholder="000.000.000-00"
            {...register('cpf', {
              required: 'CPF é obrigatório',
              validate: (v) => validarCPF(v) || 'CPF inválido',
            })}
            onChange={handleCPF}
            className={errors.cpf ? 'input-erro' : ''}
          />
          {errors.cpf && <span className="mensagem-erro">{errors.cpf.message}</span>}
        </div>

        {/* E-mail */}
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

        {/* Senha */}
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            placeholder="Mínimo 8 caracteres"
            {...register('senha', {
              required: 'Senha é obrigatória',
              minLength: { value: 8, message: 'Mínimo 8 caracteres' },
              validate: {
                temNumero: (v) => /[0-9]/.test(v) || 'Inclua ao menos um número',
                temMaiuscula: (v) => /[A-Z]/.test(v) || 'Inclua ao menos uma letra maiúscula',
              },
            })}
            className={errors.senha ? 'input-erro' : ''}
          />
          {errors.senha && <span className="mensagem-erro">{errors.senha.message}</span>}
        </div>

        {/* Confirmar Senha */}
        <div className="campo">
          <label htmlFor="confirmarSenha">Confirmar senha</label>
          <input
            id="confirmarSenha"
            type="password"
            placeholder="Repita a senha"
            {...register('confirmarSenha', {
              required: 'Por favor confirme sua senha',
              validate: (v) => v === senhaAtual || 'As senhas não coincidem',
            })}
            className={errors.confirmarSenha ? 'input-erro' : ''}
          />
          {errors.confirmarSenha && (
            <span className="mensagem-erro">{errors.confirmarSenha.message}</span>
          )}
        </div>

        {/* Data de Nascimento */}
        <div className="campo">
          <label htmlFor="dataNascimento">Data de nascimento</label>
          <input
            id="dataNascimento"
            type="date"
            {...register('dataNascimento', {
              required: 'Data de nascimento é obrigatória',
              validate: {
                idadeMinima: (v) => calcularIdade(v) >= 13 || 'Idade mínima: 13 anos',
                dataValida: (v) => calcularIdade(v) <= 120 || 'Data inválida',
              },
            })}
            className={errors.dataNascimento ? 'input-erro' : ''}
          />
          {errors.dataNascimento && (
            <span className="mensagem-erro">{errors.dataNascimento.message}</span>
          )}
        </div>

        <button type="submit" className="btn-cadastrar" disabled={isSubmitting}>
          {isSubmitting ? 'Cadastrando...' : 'Criar conta'}
        </button>

        <p className="link-login">
          Já tem conta? <a href="/login">Entrar</a>
        </p>
      </form>
    </div>
  );
}
