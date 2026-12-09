
-- ==========================================
-- SISTEMA DE GERENCIAMENTO DE BIBLIOTECA
-- 04 - PROCEDIMENTOS
-- ==========================================

-- PROCEDIMENTO: REGISTRAR EMPRESTIMO
-- Verifica a disponibilidade do livro
-- e registra o emprestimo para o leitor.

CREATE OR REPLACE PROCEDURE registrar_emprestimo(
    p_id_leitor INTEGER,
    p_id_livro INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_quantidade INTEGER;
BEGIN

    -- 1. Verificar a disponibilidade do livro
    SELECT quantidade_disponivel
    INTO v_quantidade
    FROM livros
    WHERE id_livro = p_id_livro
    FOR UPDATE;

    -- 2. Verificar se o livro existe
    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Livro nao encontrado.';
    END IF;

    -- 3. Verificar se existem exemplares disponiveis
    IF v_quantidade <= 0 THEN
        RAISE EXCEPTION
            'Livro indisponivel para emprestimo.';
    END IF;

    -- 4. Registrar o emprestimo
    INSERT INTO emprestimos (
        id_leitor,
        id_livro,
        data_emprestimo,
        data_prevista,
        status
    )
    VALUES (
        p_id_leitor,
        p_id_livro,
        CURRENT_DATE,
        CURRENT_DATE + 7,
        'ativo'
    );

    -- 5. A trigger trg_estoque sera executada
    -- automaticamente durante o INSERT.

END;
$$;
