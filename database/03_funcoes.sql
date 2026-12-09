
-- ========================================
-- SISTEMA DE GERENCIAMENTO DE BIBLIOTECA
-- 03 - FUNCOES
-- ========================================

-- FUNCAO: TOTAL DE EMPRESTIMOS ATIVOS
-- Conta os emprestimos ativos de um leitor.

CREATE OR REPLACE FUNCTION total_emprestimos_ativos(
    p_id_leitor INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    total INTEGER;
BEGIN
    SELECT COUNT(*)
    INTO total
    FROM emprestimos
    WHERE id_leitor = p_id_leitor
      AND status = 'ativo'
      AND data_devolucao IS NULL;

    RETURN total;
END;
$$;
