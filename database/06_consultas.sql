
-- =====================================================
-- BOOKI - SISTEMA DE GERENCIAMENTO DE BIBLIOTECA
-- Banco de dados: biblioteca_trabalho_final
-- Arquivo: 06_consultas.sql
-- Objetivo: Consultar e validar os dados do sistema
-- =====================================================


-- 1. CONSULTAR TODOS OS LIVROS

SELECT *
FROM public.livros
ORDER BY id_livro;


-- 2. CONSULTAR TODOS OS LEITORES

SELECT *
FROM public.leitores
ORDER BY id_leitor;


-- 3. CONSULTAR TODOS OS USUARIOS
-- Nao exibe o hash da senha

SELECT
    id_usuario,
    nome,
    email,
    perfil,
    ativo,
    data_cadastro
FROM public.usuarios
ORDER BY id_usuario;


-- 4. CONSULTAR TODOS OS EMPRESTIMOS

SELECT *
FROM public.emprestimos
ORDER BY id_emprestimo;


-- 5. CONSULTAR ESTOQUE DOS LIVROS

SELECT
    id_livro,
    titulo,
    quantidade_total,
    quantidade_disponivel
FROM public.livros
ORDER BY titulo;


-- 6. CONSULTAR EMPRESTIMOS ATIVOS

SELECT *
FROM public.emprestimos
WHERE status = 'ativo'
ORDER BY id_emprestimo;


-- 7. CONSULTAR EMPRESTIMOS DEVOLVIDOS

SELECT *
FROM public.emprestimos
WHERE status = 'devolvido'
ORDER BY id_emprestimo;


-- 8. CONSULTAR TOTAL DE EMPRESTIMOS ATIVOS
-- Utilizacao da funcao criada no arquivo 03

SELECT
    id_leitor,
    nome,
    public.total_emprestimos_ativos(id_leitor)
        AS total_emprestimos_ativos
FROM public.leitores
ORDER BY id_leitor;


-- 9. CONSULTAR LIVROS POR TITULO

SELECT *
FROM public.livros
WHERE titulo ILIKE '%Crime%';


-- 10. CONSULTAR EMPRESTIMOS COM NOME DO LEITOR
-- E TITULO DO LIVRO

SELECT
    e.id_emprestimo,
    l.nome AS leitor,
    b.titulo AS livro,
    e.data_emprestimo,
    e.data_prevista,
    e.data_devolucao,
    e.status
FROM public.emprestimos e
JOIN public.leitores l
    ON e.id_leitor = l.id_leitor
JOIN public.livros b
    ON e.id_livro = b.id_livro
ORDER BY e.id_emprestimo;


-- 11. CONSULTAR EMPRESTIMOS ATRASADOS

SELECT
    e.id_emprestimo,
    l.nome AS leitor,
    b.titulo AS livro,
    e.data_emprestimo,
    e.data_prevista,
    CURRENT_DATE - e.data_prevista AS dias_atraso
FROM public.emprestimos e
JOIN public.leitores l
    ON e.id_leitor = l.id_leitor
JOIN public.livros b
    ON e.id_livro = b.id_livro
WHERE e.status = 'ativo'
  AND e.data_prevista < CURRENT_DATE
ORDER BY e.data_prevista;


-- 12. CONSULTAR OS CINCO LIVROS MAIS EMPRESTADOS

SELECT
    b.id_livro,
    b.titulo,
    COUNT(e.id_emprestimo) AS total_emprestimos
FROM public.livros b
JOIN public.emprestimos e
    ON b.id_livro = e.id_livro
GROUP BY b.id_livro, b.titulo
ORDER BY total_emprestimos DESC, b.titulo
LIMIT 5;


-- 13. VERIFICAR INCONSISTENCIAS NO ESTOQUE
-- O resultado esperado e nenhuma linha retornada

SELECT
    b.id_livro,
    b.titulo,
    b.quantidade_total,
    b.quantidade_disponivel,
    COUNT(e.id_emprestimo) AS emprestimos_ativos
FROM public.livros b
LEFT JOIN public.emprestimos e
    ON b.id_livro = e.id_livro
    AND e.status = 'ativo'
GROUP BY
    b.id_livro,
    b.titulo,
    b.quantidade_total,
    b.quantidade_disponivel
HAVING b.quantidade_disponivel <>
    b.quantidade_total - COUNT(e.id_emprestimo);
