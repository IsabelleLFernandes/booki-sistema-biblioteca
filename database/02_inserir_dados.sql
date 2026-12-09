
-- =====================================================
-- BOOKI - SISTEMA DE GERENCIAMENTO DE BIBLIOTECA
-- Banco de dados: biblioteca_trabalho_final
-- Arquivo: 02_inserir_dados.sql
-- Objetivo: Inserir dados iniciais de demonstracao
-- =====================================================

BEGIN;

-- =====================================================
-- 1. USUARIOS
-- O cadastro deve ser realizado pela aplicacao, garantindo o armazenamento da senha com bcrypt.
-- =====================================================


-- =====================================================
-- 2. LEITORES
-- =====================================================

INSERT INTO public.leitores (
    nome,
    cpf,
    telefone,
    email,
    ativo
)
VALUES (
    'Maria Silva',
    '12345678900',
    '62999999999',
    'maria@exemplo.com',
    TRUE
)
ON CONFLICT (cpf) DO NOTHING;


-- =====================================================
-- 3. LIVROS
-- =====================================================

INSERT INTO public.livros (
    titulo,
    autor,
    editora,
    ano_publicacao,
    isbn,
    quantidade_total,
    quantidade_disponivel
)
VALUES
(
    'Crime e Castigo',
    'Fiódor Dostoiévski',
    'Editora 34',
    1867,
    '9788573266467',
    5,
    5
),
(
    'Anjos e Demônios',
    'Dan Brown',
    'Editora Arqueiro Ltda',
    2000,
    '9788599296394',
    5,
    5
)
ON CONFLICT (isbn) DO NOTHING;


-- =====================================================
-- 4. EMPRESTIMOS
-- Registro de um emprestimo ja devolvido
-- Identificacao do leitor pelo CPF e do livro pelo ISBN
-- =====================================================

INSERT INTO public.emprestimos (
    id_leitor,
    id_livro,
    data_emprestimo,
    data_prevista,
    data_devolucao,
    status
)
SELECT
    le.id_leitor,
    li.id_livro,
    DATE '2026-11-05',
    DATE '2026-11-12',
    DATE '2026-11-05',
    'devolvido'
FROM public.leitores le
CROSS JOIN public.livros li
WHERE le.cpf = '12345678900'
  AND li.isbn = '9788573266467'
  AND NOT EXISTS (
      SELECT 1
      FROM public.emprestimos e
      WHERE e.id_leitor = le.id_leitor
        AND e.id_livro = li.id_livro
        AND e.data_emprestimo = DATE '2026-11-05'
  );

COMMIT;
