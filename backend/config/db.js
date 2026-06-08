const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',        // seu usuário do MySQL
  password: '12345678',        // sua senha do MySQL (se não tiver, deixa vazio)
  database: 'loja_jogos',
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;