const express = require('express');
const cors = require('cors');
const usuariosRoutes = require('./routes/usuarios');
const jogosRoutes = require('./routes/jogos');
const carrinhoRoutes = require('./routes/carrinho');
const pedidosRoutes = require('./routes/pedidos');
const senhaRoutes = require('./routes/senha');
const bibliotecaRoutes = require('./routes/biblioteca');

const app = express();
const PORT = 3001;

// Middlewares
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Rotas
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/jogos', jogosRoutes);
app.use('/api/carrinho', carrinhoRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/senha', senhaRoutes);
app.use('/api/biblioteca', bibliotecaRoutes);

// Rota de teste
app.get('/', (req, res) => {
  res.json({ mensagem: 'Servidor rodando com sucesso!' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});