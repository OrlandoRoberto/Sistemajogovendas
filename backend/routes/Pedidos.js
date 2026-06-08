const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const autenticar = require('../middlewares/autenticar');

// ─── LISTAR PEDIDOS DO USUÁRIO ────────────────────────────────
router.get('/', autenticar, async (req, res) => {
  try {
    const [pedidos] = await pool.query(
      'SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY criado_em DESC',
      [req.usuario.id]
    );

    for (const pedido of pedidos) {
      const [itens] = await pool.query(
        `SELECT pi.tipo, pi.preco, j.titulo, j.imagem_url
         FROM pedido_itens pi
         JOIN jogos j ON pi.jogo_id = j.id
         WHERE pi.pedido_id = ?`,
        [pedido.id]
      );
      pedido.itens = itens;
    }

    return res.status(200).json(pedidos);
  } catch (err) {
    console.error('Erro ao buscar pedidos:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

// ─── FINALIZAR PEDIDO ─────────────────────────────────────────
router.post('/', autenticar, async (req, res) => {
  const { itens, total } = req.body;

  if (!itens || itens.length === 0) {
    return res.status(400).json({ mensagem: 'Carrinho vazio.' });
  }

  try {
    const [pedido] = await pool.query(
      'INSERT INTO pedidos (usuario_id, total, status) VALUES (?, ?, ?)',
      [req.usuario.id, total, 'pago']
    );

    const pedido_id = pedido.insertId;

    for (const item of itens) {
      const preco = item.tipo === 'compra' ? item.preco_compra : item.preco_aluguel;
      await pool.query(
        'INSERT INTO pedido_itens (pedido_id, jogo_id, tipo, preco) VALUES (?, ?, ?, ?)',
        [pedido_id, item.jogo_id, item.tipo, preco]
      );
    }

    await pool.query(
      'DELETE FROM carrinho WHERE usuario_id = ?',
      [req.usuario.id]
    );

    return res.status(201).json({ mensagem: 'Pedido realizado com sucesso!' });

  } catch (err) {
    console.error('Erro ao finalizar pedido:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

module.exports = router;