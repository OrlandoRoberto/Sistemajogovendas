const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const transporter = require('../config/email');

// ─── SOLICITAR REDEFINIÇÃO ────────────────────────────────────
router.post('/esqueci', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ mensagem: 'E-mail é obrigatório.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ?', [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensagem: 'E-mail não encontrado.' });
    }

    // Gera token único
    const token = crypto.randomBytes(32).toString('hex');
    const expiracao = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    // Salva token no banco
    await pool.query(
      'UPDATE usuarios SET reset_token = ?, reset_expiracao = ? WHERE email = ?',
      [token, expiracao, email]
    );

    // Envia e-mail
    const link = `http://localhost:5173/redefinir-senha?token=${token}`;

    await transporter.sendMail({
      from: '"GameLand" <om1172287@gmail.com>',
      to: email,
      subject: 'Redefinição de senha - GameLand',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
          <h2 style="color: #01D1A6;">🎮 GameLand</h2>
          <p>Você solicitou a redefinição da sua senha.</p>
          <p>Clique no botão abaixo para criar uma nova senha:</p>
          <a href="${link}" style="
            display: inline-block;
            padding: 12px 24px;
            background-color: #01D1A6;
            color: #000000;
            text-decoration: none;
            border-radius: 8px;
            font-weight: bold;
            margin: 16px 0;
          ">Redefinir senha</a>
          <p style="color: #666;">Este link expira em 1 hora.</p>
          <p style="color: #666;">Se você não solicitou isso, ignore este e-mail.</p>
        </div>
      `,
    });

    return res.status(200).json({ mensagem: 'E-mail enviado com sucesso!' });

  } catch (err) {
    console.error('Erro ao enviar e-mail:', err);
    return res.status(500).json({ mensagem: 'Erro ao enviar e-mail.' });
  }
});

// ─── REDEFINIR SENHA ──────────────────────────────────────────
router.post('/redefinir', async (req, res) => {
  const { token, novaSenha } = req.body;

  if (!token || !novaSenha) {
    return res.status(400).json({ mensagem: 'Token e nova senha são obrigatórios.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, reset_expiracao FROM usuarios WHERE reset_token = ?', [token]
    );

    if (rows.length === 0) {
      return res.status(400).json({ mensagem: 'Token inválido.' });
    }

    const usuario = rows[0];

    if (new Date() > new Date(usuario.reset_expiracao)) {
      return res.status(400).json({ mensagem: 'Token expirado. Solicite um novo.' });
    }

    const senhaHash = await bcrypt.hash(novaSenha, 10);

    await pool.query(
      'UPDATE usuarios SET senha = ?, reset_token = NULL, reset_expiracao = NULL WHERE id = ?',
      [senhaHash, usuario.id]
    );

    return res.status(200).json({ mensagem: 'Senha redefinida com sucesso!' });

  } catch (err) {
    console.error('Erro ao redefinir senha:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

module.exports = router;