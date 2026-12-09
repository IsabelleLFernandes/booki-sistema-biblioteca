
-- =====================================================
-- BOOKI - SISTEMA DE GERENCIAMENTO DE BIBLIOTECA
-- Banco de dados: biblioteca_trabalho_final
-- Arquivo: 01_criar_tabelas.sql
-- Objetivo: Criar as tabelas e restrições do sistema
-- =====================================================

BEGIN;

-- =====================================================
-- 1. TABELA LIVROS
-- Armazena os dados das obras e o controle de estoque
-- =====================================================

CREATE TABLE IF NOT EXISTS public.livros (
    id_livro SERIAL NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    autor VARCHAR(100) NOT NULL,
    editora VARCHAR(100),
    ano_publicacao INTEGER,
    isbn VARCHAR(20),
    quantidade_total INTEGER NOT NULL,
    quantidade_disponivel INTEGER NOT NULL,

    CONSTRAINT livros_pkey
        PRIMARY KEY (id_livro),

    CONSTRAINT livros_isbn_key
        UNIQUE (isbn),

    CONSTRAINT livros_check
        CHECK (
            quantidade_disponivel >= 0
            AND quantidade_disponivel <= quantidade_total
        ),

    CONSTRAINT livros_quantidade_total_check
        CHECK (quantidade_total >= 0)
);


-- =====================================================
-- 2. TABELA LEITORES
-- Armazena os dados cadastrais dos leitores
-- =====================================================

CREATE TABLE IF NOT EXISTS public.leitores (
    id_leitor SERIAL NOT NULL,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(150),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ativo BOOLEAN DEFAULT TRUE,

    CONSTRAINT leitores_pkey
        PRIMARY KEY (id_leitor),

    CONSTRAINT leitores_cpf_key
        UNIQUE (cpf)
);


-- =====================================================
-- 3. TABELA USUARIOS
-- Armazena os dados de cadastro e autenticação
-- =====================================================

CREATE TABLE IF NOT EXISTS public.usuarios (
    id_usuario SERIAL NOT NULL,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    senha VARCHAR(255) NOT NULL,
    perfil VARCHAR(20) DEFAULT 'bibliotecario',
    ativo BOOLEAN DEFAULT TRUE,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT usuarios_pkey
        PRIMARY KEY (id_usuario),

    CONSTRAINT usuarios_email_key
        UNIQUE (email)
);


-- =====================================================
-- 4. TABELA EMPRESTIMOS
-- Registra os empréstimos e devoluções dos livros
-- =====================================================

CREATE TABLE IF NOT EXISTS public.emprestimos (
    id_emprestimo SERIAL NOT NULL,
    id_leitor INTEGER NOT NULL,
    id_livro INTEGER NOT NULL,
    data_emprestimo DATE DEFAULT CURRENT_DATE,
    data_prevista DATE NOT NULL,
    data_devolucao DATE,
    status VARCHAR(20) DEFAULT 'ativo',

    CONSTRAINT emprestimos_pkey
        PRIMARY KEY (id_emprestimo),

    CONSTRAINT fk_leitor
        FOREIGN KEY (id_leitor)
        REFERENCES public.leitores (id_leitor)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT fk_livro
        FOREIGN KEY (id_livro)
        REFERENCES public.livros (id_livro)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
);

COMMIT;
