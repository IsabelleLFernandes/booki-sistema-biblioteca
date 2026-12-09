const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

require('dotenv').config();

const express = require('express');
const path = require('path')
const cors = require('cors');
const pool = require('./db');

const app = express();

// MIDDLEWARE DE REGISTRO DAS REQUISIÇÕES
app.use((req, res, next) => {
    const inicio = Date.now();

    res.on("finish", () => {
        const tempo = Date.now() - inicio;

        console.log(
            `${req.method} ${req.originalUrl} ${res.statusCode} - ${tempo} ms`
        );
    });

    next();
});

// CONFIGURAÇÕES
app.use(cors({
    origin: [
        'http://127.0.0.1:5500',
        'http://localhost:5500'
    ]
}));

app.use(express.json());

// ROTAS DA API
const api = express.Router();

app.use('/api', api);

// Compatibilidade com as rotas antigas
app.use('/', api);

// Disponibilizar o frontend do Booki
app.use(express.static(
    path.join(__dirname, "../../frontend")
));

// MIDDLEWARE DE AUTENTICAÇÃO
const autenticarToken = (req, res, next) => {

    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            erro: "Token de autenticação não informado."
        });
    }

    const token = authorization.split(" ")[1];

    try {
        const usuario = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.usuario = usuario;

        next();

    } catch (erro) {
        return res.status(401).json({
            erro: "Token inválido ou expirado."
        });
    }
};

// PROTEÇÃO DAS ROTAS DA API
api.use((req, res, next) => {

    // Permitir o login sem autenticação
    if (req.method === "POST" &&
        req.path === "/auth/login") {
        return next();
    }

    // Permitir o cadastro sem autenticação
    if (req.method === "POST" &&
        req.path === "/auth/cadastro") {
        return next();
    }

    // Permitir o teste de conexão com o banco
    if (req.method === "GET" &&
        req.path === "/teste-banco") {
        return next();
    }

    // Proteger os recursos da biblioteca
    if (/^\/(livros|leitores|emprestimos)(\/|$)/i.test(req.path)) {
        return autenticarToken(req, res, next);
    }

    next();
});

// FUNÇÕES AUXILIARES
const idValido = value =>
    Number.isSafeInteger(Number(value)) &&
    Number(value) > 0;

const erroServidor = (res, erro) => {
    console.error(erro);

    return res.status(500).json({
        erro: 'Erro interno. Consulte o terminal do servidor.'
    });
};

const validarLivro = data => {
    const quantidade = Number(data.quantidade_total);
    const ano = Number(data.ano_publicacao);

    if (
        typeof data.titulo !== 'string' ||
        !data.titulo.trim() ||
        typeof data.autor !== 'string' ||
        !data.autor.trim() ||
        !Number.isInteger(ano) ||
        ano < 1 ||
        !Number.isInteger(quantidade) ||
        quantidade < 0
    ) {
        return null;
    }

    return {
        titulo: data.titulo.trim(),
        autor: data.autor.trim(),
        editora: data.editora || null,
        ano,
        isbn: data.isbn || null,
        quantidade
    };
};

 // ROTA INICIAL - ABRIR O BOOKI
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../../frontend/index.html")
    );
});

// TESTAR CONEXÃO COM POSTGRESQL
api.get('/teste-banco', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT CURRENT_DATABASE() AS banco'
        );

        res.json({
            mensagem: 'Conexão realizada com sucesso!',
            banco: resultado.rows[0].banco
        });

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// ========================================
// GERENCIAMENTO DE LIVROS
// ========================================

// CONSULTAR LIVROS
api.get('/livros', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM livros ORDER BY id_livro'
        );

        res.json(resultado.rows);

    } catch (erro) {
        erroServidor(res, erro);
    }
});

 // CONSULTAR TOTAL DE EMPRÉSTIMOS ATIVOS DE UM LEITOR
api.get("/leitores/:id/emprestimos-ativos", async (req, res) => {
  try {
    const id_leitor = Number(req.params.id);

    if (!Number.isInteger(id_leitor) || id_leitor <= 0) {
      return res.status(400).json({
        erro: "ID do leitor inválido."
      });
    }

    const resultado = await pool.query(
      `SELECT total_emprestimos_ativos($1) AS total`,
      [id_leitor]
    );

    res.json({
      id_leitor,
      total_emprestimos_ativos: resultado.rows[0].total
    });

  } catch (erro) {
    erroServidor(res, erro);
  }
});

 // LIVROS MAIS EMPRESTADOS
api.get("/livros/mais-emprestados", async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT
                l.id_livro,
                l.titulo,
                COUNT(e.id_emprestimo) AS total_emprestimos
            FROM livros l
            INNER JOIN emprestimos e
                ON l.id_livro = e.id_livro
            GROUP BY l.id_livro, l.titulo
            ORDER BY total_emprestimos DESC, l.titulo ASC
            LIMIT 5
        `);

        res.json(resultado.rows);

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// CADASTRAR LIVRO
api.post('/livros', async (req, res) => {
    const dados = validarLivro(req.body);

    if (!dados) {
        return res.status(400).json({
            erro: 'Informe título, autor, ano e quantidade válidos.'
        });
    }

    try {
        const resultado = await pool.query(
            `INSERT INTO livros (
                titulo,
                autor,
                editora,
                ano_publicacao,
                isbn,
                quantidade_total,
                quantidade_disponivel
            )
            VALUES ($1, $2, $3, $4, $5, $6, $6)
            RETURNING *`,
            [
                dados.titulo,
                dados.autor,
                dados.editora,
                dados.ano,
                dados.isbn,
                dados.quantidade
            ]
        );

        res.status(201).json({
            mensagem: 'Livro cadastrado com sucesso!',
            livro: resultado.rows[0]
        });

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// EDITAR LIVRO
api.put('/livros/:id', async (req, res) => {
    const dados = validarLivro(req.body);

    if (!idValido(req.params.id) || !dados) {
        return res.status(400).json({
            erro: 'Dados inválidos.'
        });
    }

    try {
        const resultado = await pool.query(
            `UPDATE livros
             SET titulo = $1,
                 autor = $2,
                 editora = $3,
                 ano_publicacao = $4,
                 isbn = $5,
                 quantidade_total = $6,
                 quantidade_disponivel =
                    quantidade_disponivel +
                    ($6 - quantidade_total)
             WHERE id_livro = $7
               AND quantidade_disponivel +
                   ($6 - quantidade_total) >= 0
             RETURNING *`,
            [
                dados.titulo,
                dados.autor,
                dados.editora,
                dados.ano,
                dados.isbn,
                dados.quantidade,
                Number(req.params.id)
            ]
        );

        if (!resultado.rowCount) {
            return res.status(409).json({
                erro: 'Livro não encontrado ou quantidade inferior à quantidade emprestada.'
            });
        }

        res.json({
            mensagem: 'Livro atualizado com sucesso!',
            livro: resultado.rows[0]
        });

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// EXCLUIR LIVRO
api.delete('/livros/:id', async (req, res) => {
    if (!idValido(req.params.id)) {
        return res.status(400).json({
            erro: 'ID inválido.'
        });
    }

    try {
        const historico = await pool.query(
            `SELECT 1 FROM emprestimos
             WHERE id_livro = $1 LIMIT 1`,
            [req.params.id]
        );

        if (historico.rowCount) {
            return res.status(409).json({
                erro: 'Livro com histórico de empréstimos não pode ser excluído.'
            });
        }

        const resultado = await pool.query(
            `DELETE FROM livros
             WHERE id_livro = $1
             RETURNING id_livro`,
            [req.params.id]
        );

        if (!resultado.rowCount) {
            return res.status(404).json({
                erro: 'Livro não encontrado.'
            });
        }

        res.json({
            mensagem: 'Livro excluído com sucesso!'
        });

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// ========================================
// GERENCIAMENTO DE LEITORES
// ========================================

// CONSULTAR LEITORES
api.get('/leitores', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM leitores ORDER BY id_leitor'
        );

        res.json(resultado.rows);

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// CADASTRAR LEITOR
api.post('/leitores', async (req, res) => {
    const { nome, cpf, telefone, email } = req.body;

    if (
        typeof nome !== 'string' ||
        !nome.trim() ||
        typeof cpf !== 'string' ||
        !cpf.trim()
    ) {
        return res.status(400).json({
            erro: 'Nome e CPF são obrigatórios.'
        });
    }

    try {
        const resultado = await pool.query(
            `INSERT INTO leitores (
                nome, cpf, telefone, email,
                data_cadastro, ativo
            )
            VALUES ($1, $2, $3, $4, CURRENT_DATE, TRUE)
            RETURNING *`,
            [
                nome.trim(),
                cpf.trim(),
                telefone || null,
                email || null
            ]
        );

        res.status(201).json(resultado.rows[0]);

    } catch (erro) {
        if (erro.code === '23505') {
            return res.status(409).json({
                erro: 'CPF ou e-mail já cadastrado.'
            });
        }

        erroServidor(res, erro);
    }
});

// EDITAR LEITOR
api.put('/leitores/:id', async (req, res) => {
    const { nome, email, telefone } = req.body;

    if (
        !idValido(req.params.id) ||
        typeof nome !== 'string' ||
        !nome.trim()
    ) {
        return res.status(400).json({
            erro: 'ID e nome válidos são obrigatórios.'
        });
    }

    try {
        const resultado = await pool.query(
            `UPDATE leitores
             SET nome = $1,
                 email = $2,
                 telefone = $3
             WHERE id_leitor = $4
             RETURNING *`,
            [
                nome.trim(),
                email || null,
                telefone || null,
                req.params.id
            ]
        );

        if (!resultado.rowCount) {
            return res.status(404).json({
                erro: 'Leitor não encontrado.'
            });
        }

        res.json(resultado.rows[0]);

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// EXCLUIR LEITOR
api.delete('/leitores/:id', async (req, res) => {
    if (!idValido(req.params.id)) {
        return res.status(400).json({
            erro: 'ID inválido.'
        });
    }

    try {
        const historico = await pool.query(
            `SELECT 1 FROM emprestimos
             WHERE id_leitor = $1 LIMIT 1`,
            [req.params.id]
        );

        if (historico.rowCount) {
            return res.status(409).json({
                erro: 'Leitor com histórico de empréstimos não pode ser excluído.'
            });
        }

        const resultado = await pool.query(
            `DELETE FROM leitores
             WHERE id_leitor = $1
             RETURNING id_leitor`,
            [req.params.id]
        );

        if (!resultado.rowCount) {
            return res.status(404).json({
                erro: 'Leitor não encontrado.'
            });
        }

        res.json({
            mensagem: 'Leitor excluído.'
        });

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// ========================================
// GERENCIAMENTO DE EMPRÉSTIMOS
// ========================================

// CONSULTAR EMPRÉSTIMOS
api.get('/emprestimos', async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT
                e.id_emprestimo,
                l.nome AS leitor,
                b.titulo AS livro,
                e.data_emprestimo,
                e.data_prevista,
                e.data_devolucao,
                e.status
             FROM emprestimos e
             JOIN leitores l
                ON l.id_leitor = e.id_leitor
             JOIN livros b
                ON b.id_livro = e.id_livro
             ORDER BY e.id_emprestimo`
        );

        res.json(resultado.rows);

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// REGISTRAR EMPRÉSTIMO
api.post('/emprestimos', async (req, res) => {
    const { id_leitor, id_livro } = req.body;

    if (!idValido(id_leitor) || !idValido(id_livro)) {
        return res.status(400).json({
            erro: 'Leitor e livro inválidos.'
        });
    }

    let client;

    try {
        client = await pool.connect();

        await client.query('BEGIN');

        const livro = await client.query(
            `SELECT quantidade_disponivel
             FROM livros
             WHERE id_livro = $1
             FOR UPDATE`,
            [id_livro]
        );

        if (
            !livro.rowCount ||
            livro.rows[0].quantidade_disponivel <= 0
        ) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                erro: 'Livro não encontrado ou sem exemplares disponíveis.'
            });
        }

        const leitor = await client.query(
            `SELECT id_leitor
             FROM leitores
             WHERE id_leitor = $1
               AND ativo = TRUE`,
            [id_leitor]
        );

        if (!leitor.rowCount) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                erro: 'Leitor ativo não encontrado.'
            });
        }

        // Procedure criada anteriormente no PostgreSQL
        await client.query(
            'CALL registrar_emprestimo($1, $2)',
            [id_leitor, id_livro]
        );

        await client.query('COMMIT');

        res.status(201).json({
            mensagem: 'Empréstimo registrado com sucesso!'
        });

    } catch (erro) {
        if (client) {
            await client.query('ROLLBACK');
        }

        erroServidor(res, erro);

    } finally {
        if (client) {
            client.release();
        }
    }
});

// REGISTRAR DEVOLUÇÃO
api.put('/emprestimos/:id/devolver', async (req, res) => {
    if (!idValido(req.params.id)) {
        return res.status(400).json({   
            erro: 'ID inválido.'
        });
    }

    try {
        const resultado = await pool.query(
            `UPDATE emprestimos
             SET status = 'devolvido',
                 data_devolucao = CURRENT_DATE
             WHERE id_emprestimo = $1
               AND status = 'ativo'
             RETURNING *`,
            [req.params.id]
        );

        if (!resultado.rowCount) {
            return res.status(404).json({
                erro: 'Empréstimo ativo não encontrado.'
            });
        }

        res.json({
            mensagem: 'Devolução registrada com sucesso!',
            emprestimo: resultado.rows[0]
        });

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// CADASTRAR USUÁRIO
app.post("/api/auth/cadastro", async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !nome.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            senha.length < 8
        ) {
            return res.status(400).json({
                erro: "Informe nome, e-mail válido e senha com pelo menos 8 caracteres."
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const senhaHash = await bcrypt.hash(senha, 12);

        const resultado = await pool.query(
            `INSERT INTO usuarios (nome, email, senha)
             VALUES ($1, $2, $3)
             RETURNING id_usuario, nome, email, perfil`,
            [nome.trim(), emailNormalizado, senhaHash]
        );

        res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        if (erro.code === "23505") {
            return res.status(409).json({
                erro: "Este e-mail já está cadastrado."
            });
        }

        console.error("Erro ao cadastrar usuário:", erro.message);

        res.status(500).json({
            erro: "Erro interno ao cadastrar usuário."
        });
    }
});

// LOGIN DO USUÁRIO
api.post("/auth/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).json({
                erro: "Informe e-mail e senha."
            });
        }

        const resultado = await pool.query(
            `SELECT id_usuario, nome, email, senha, perfil
             FROM usuarios
             WHERE LOWER(email) = LOWER($1)
             AND ativo = true`,
            [email.trim()]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                erro: "E-mail ou senha inválidos."
            });
        }

        const usuario = resultado.rows[0];

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "E-mail ou senha inválidos."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET não configurada.");
        }

        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                perfil: usuario.perfil
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
        );

        res.json({
            mensagem: "Login realizado com sucesso!",
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nome: usuario.nome,
                email: usuario.email,
                perfil: usuario.perfil
            }
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro interno ao realizar login."
        });
    }
});

// CONSULTAR EMPRÉSTIMOS ATRASADOS
api.get("/emprestimos/atrasados", async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT
                e.id_emprestimo,
                l.nome AS leitor,
                lv.titulo AS livro,
                e.data_emprestimo,
                e.data_prevista,
                CURRENT_DATE - e.data_prevista AS dias_atraso
            FROM emprestimos e
            JOIN leitores l
                ON e.id_leitor = l.id_leitor
            JOIN livros lv
                ON e.id_livro = lv.id_livro
            WHERE e.status = 'ativo'
              AND e.data_prevista < CURRENT_DATE
            ORDER BY e.data_prevista ASC
        `);

        res.json(resultado.rows);

    } catch (erro) {
        erroServidor(res, erro);
    }
});

// TRATAMENTO DE ROTAS NÃO ENCONTRADAS
app.use((req, res) => {
    res.status(404).json({
        erro: "Rota não encontrada."
    });
});

// MIDDLEWARE CENTRALIZADO DE ERROS
app.use((erro, req, res, next) => {
    console.error(erro);

    if (res.headersSent) {
        return next(erro);
    }

    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({
            erro: "Formato JSON inválido."
        });
    }

    const status = erro.status || erro.statusCode || 500;

    return res.status(status).json({
        erro: status >= 500
            ? "Erro interno do servidor."
            : "Não foi possível processar a requisição."
    });
});

// ========================================
// INICIAR SERVIDOR
// ========================================

const PORT = Number(process.env.PORT) || 45000;

console.log("Iniciando servidor - PID:", process.pid);

app.listen(PORT, () => {
    console.log(
        `Sistema de Biblioteca iniciado na porta ${PORT}`
    );
});
