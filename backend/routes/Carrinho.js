const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const autenticar = require('../middlewares/autenticar');

// ─── LISTAR CARRINHO DO USUÁRIO ───────────────────────────────
router.get('/', autenticar, async (req, res) => {
  try {
    const [itens] = await pool.query(
      `SELECT c.id, c.tipo, c.jogo_id, j.titulo, j.imagem_url, j.preco_compra, j.preco_aluguel
       FROM carrinho c
       JOIN jogos j ON c.jogo_id = j.id
       WHERE c.usuario_id = ?`,
      [req.usuario.id]
    );
    return res.status(200).json(itens);
  } catch (err) {
    console.error('Erro ao buscar carrinho:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

// ─── ADICIONAR AO CARRINHO ────────────────────────────────────
router.post('/', autenticar, async (req, res) => {
  const { jogo_id, tipo } = req.body;

  if (!jogo_id || !tipo) {
    return res.status(400).json({ mensagem: 'Jogo e tipo são obrigatórios.' });
  }

  try {
    const [existe] = await pool.query(
      'SELECT id FROM carrinho WHERE usuario_id = ? AND jogo_id = ? AND tipo = ?',
      [req.usuario.id, jogo_id, tipo]
    );

    if (existe.length > 0) {
      return res.status(409).json({ mensagem: 'Item já está no carrinho.' });
    }

    await pool.query(
      'INSERT INTO carrinho (usuario_id, jogo_id, tipo) VALUES (?, ?, ?)',
      [req.usuario.id, jogo_id, tipo]
    );

    return res.status(201).json({ mensagem: 'Item adicionado ao carrinho!' });
  } catch (err) {
    console.error('Erro ao adicionar ao carrinho:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

// ─── REMOVER DO CARRINHO ──────────────────────────────────────
router.delete('/:id', autenticar, async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM carrinho WHERE id = ? AND usuario_id = ?',
      [req.params.id, req.usuario.id]
    );
    return res.status(200).json({ mensagem: 'Item removido do carrinho.' });
  } catch (err) {
    console.error('Erro ao remover do carrinho:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

module.exports = router;