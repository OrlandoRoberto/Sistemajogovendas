const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const autenticar = require('../middlewares/autenticar');

const JWT_SECRET = 'loja_jogos_secret_key_2024';

// ─── CADASTRO ────────────────────────────────────────────────
router.post('/cadastro', async (req, res) => {
  const { nome, cpf, email, senha, dataNascimento } = req.body;

  if (!nome || !cpf || !email || !senha || !dataNascimento) {
    return res.status(400).json({ mensagem: 'Todos os campos são obrigatórios.' });
  }

  try {
    const [emailExiste] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ?', [email]
    );
    if (emailExiste.length > 0) {
      return res.status(409).json({ mensagem: 'E-mail já cadastrado.' });
    }

    const cpfLimpo = cpf.replace(/\D/g, '');
    const [cpfExiste] = await pool.query(
      'SELECT id FROM usuarios WHERE cpf = ?', [cpfLimpo]
    );
    if (cpfExiste.length > 0) {
      return res.status(409).json({ mensagem: 'CPF já cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    await pool.query(
      'INSERT INTO usuarios (nome, cpf, email, senha, data_nascimento) VALUES (?, ?, ?, ?, ?)',
      [nome, cpfLimpo, email, senhaHash, dataNascimento]
    );

    return res.status(201).json({ mensagem: 'Cadastro realizado com sucesso!' });

  } catch (err) {
    console.error('Erro ao cadastrar:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

// ─── LOGIN ───────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ mensagem: 'E-mail e senha são obrigatórios.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM usuarios WHERE email = ?', [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ mensagem: 'E-mail ou senha incorretos.' });
    }

    const usuario = rows[0];

   const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
if (!senhaCorreta) {
  return res.status(401).json({ mensagem: 'E-mail ou senha incorretos.' });
}

if (usuario.status === 'inativo') {
  return res.status(403).json({ mensagem: 'Conta desativada', conta_inativa: true });
}
    

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, nome: usuario.nome },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
    });

  } catch (err) {
    console.error('Erro ao fazer login:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

// ─── PERFIL DO USUÁRIO ────────────────────────────────────────
router.get('/perfil', autenticar, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nome, cpf, email, criado_em FROM usuarios WHERE id = ?',
      [req.usuario.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    }

    return res.status(200).json(rows[0]);
  } catch (err) {
    console.error('Erro ao buscar perfil:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

// ─── EXCLUIR CONTA ────────────────────────────────────────────
router.delete('/excluir', autenticar, async (req, res) => {
  const { senha } = req.body;

  if (!senha) {
    return res.status(400).json({ mensagem: 'Senha é obrigatória.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT senha FROM usuarios WHERE id = ?',
      [req.usuario.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    }

    const senhaCorreta = await bcrypt.compare(senha, rows[0].senha);
    if (!senhaCorreta) {
      return res.status(401).json({ mensagem: 'Senha incorreta.' });
    }

    await pool.query("UPDATE usuarios SET status = 'inativo' WHERE id = ?", [req.usuario.id]);

    return res.status(200).json({ mensagem: 'Conta excluída com sucesso.' });
  } catch (err) {
    console.error('Erro ao excluir conta:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

// ─── RECUPERAR CONTA ──────────────────────────────────────────
router.post('/recuperar', async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ mensagem: 'E-mail e senha são obrigatórios.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM usuarios WHERE email = ?', [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensagem: 'E-mail não encontrado.' });
    }

    const usuario = rows[0];

    if (usuario.status === 'ativo') {
      return res.status(400).json({ mensagem: 'Esta conta já está ativa.' });
    }

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
    if (!senhaCorreta) {
      return res.status(401).json({ mensagem: 'Senha incorreta.' });
    }

    await pool.query("UPDATE usuarios SET status = 'ativo' WHERE id = ?", [usuario.id]);

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, nome: usuario.nome },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      mensagem: 'Conta reativada com sucesso!',
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
    });

  } catch (err) {
    console.error('Erro ao recuperar conta:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});
module.exports = router;