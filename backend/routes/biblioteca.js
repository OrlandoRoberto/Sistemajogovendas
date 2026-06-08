const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const autenticar = require('../middlewares/autenticar');

// ─── LISTAR BIBLIOTECA DO USUÁRIO ─────────────────────────────
router.get('/', autenticar, async (req, res) => {
  try {
    const [jogos] = await pool.query(
      `SELECT DISTINCT pi.tipo, j.titulo, j.imagem_url, j.descricao, j.genero
       FROM pedido_itens pi
       JOIN jogos j ON pi.jogo_id = j.id
       JOIN pedidos p ON pi.pedido_id = p.id
       WHERE p.usuario_id = ? AND p.status = 'pago'
       ORDER BY j.titulo ASC`,
      [req.usuario.id]
    );

    return res.status(200).json(jogos);
  } catch (err) {
    console.error('Erro ao buscar biblioteca:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

module.exports = router;