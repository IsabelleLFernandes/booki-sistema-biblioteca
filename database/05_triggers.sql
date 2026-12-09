
-- ==========================================
-- SISTEMA DE GERENCIAMENTO DE BIBLIOTECA
-- 05 - TRIGGERS
-- ==========================================

-- FUNCAO: SINCRONIZAR ESTOQUE

CREATE OR REPLACE FUNCTION sincronizar_estoque()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN

    -- Quando um livro for emprestado
    IF TG_OP = 'INSERT' THEN

        IF NEW.status = 'ativo' THEN
            UPDATE livros
            SET quantidade_disponivel =
                quantidade_disponivel - 1
            WHERE id_livro = NEW.id_livro
              AND quantidade_disponivel > 0;

            IF NOT FOUND THEN
                RAISE EXCEPTION
                    'Livro indisponivel para emprestimo';
            END IF;
        END IF;

    -- Quando um livro for devolvido
    ELSIF TG_OP = 'UPDATE' THEN

        IF OLD.status = 'ativo'
           AND NEW.status = 'devolvido' THEN

            UPDATE livros
            SET quantidade_disponivel =
                quantidade_disponivel + 1
            WHERE id_livro = NEW.id_livro;

        END IF;

    END IF;

    RETURN NEW;
END;
$$;

-- RECRIAR O GATILHO

DROP TRIGGER IF EXISTS trg_estoque
ON emprestimos;

CREATE TRIGGER trg_estoque
BEFORE INSERT OR UPDATE OF status, data_devolucao
ON emprestimos
FOR EACH ROW
EXECUTE FUNCTION sincronizar_estoque();
