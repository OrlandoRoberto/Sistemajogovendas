const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// ─── LISTAR TODOS OS JOGOS ────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const [jogos] = await pool.query(
      'SELECT * FROM jogos WHERE disponivel = 1'
    );
    return res.status(200).json(jogos);
  } catch (err) {
    console.error('Erro ao buscar jogos:', err);
    return res.status(500).json({ mensagem: 'Erro interno do servidor.' });
  }
});

module.exports = router;