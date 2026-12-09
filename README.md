
# BOOKI — Sistema de Gerenciamento de Biblioteca

## 1. Descrição do projeto

O Booki é uma aplicação web desenvolvida para auxiliar no gerenciamento
de bibliotecas, permitindo o controle de livros, leitores, empréstimos,
devoluções e disponibilidade de exemplares.

O sistema possui uma interface integrada a uma API REST e a um banco
de dados relacional PostgreSQL, utilizando funções, procedimentos
armazenados e triggers para automatizar operações e garantir a
integridade dos dados.

## 2. Integrantes

- Daniele Cândido
- Isabelle Lemes
- Maria Alice
- Pabline Cristina
- Victor Hugo

## 3. Tecnologias utilizadas

### Frontend

- HTML5
- CSS3
- JavaScript

### Backend

- Node.js
- Express.js
- PostgreSQL (biblioteca pg)
- dotenv
- cors
- bcryptjs
- jsonwebtoken (JWT)

### Banco de dados

- PostgreSQL 18
- SQL
- PL/pgSQL

### Ferramentas de desenvolvimento

- Visual Studio Code
- pgAdmin 4

## 4. Funcionalidades

- Cadastro e autenticação de usuários.
- Cadastro, consulta, edição e exclusão de livros.
- Cadastro, consulta, edição e exclusão de leitores.
- Registro de empréstimos.
- Registro de devoluções.
- Controle automático do estoque de livros.
- Consulta de empréstimos ativos.
- Consulta de empréstimos atrasados.
- Consulta dos livros mais emprestados.
- Proteção das rotas de livros, leitores e empréstimos com JWT.

## 5. Estrutura do projeto

```text
biblioteca-projeto/
│
├── backend/
│   ├── src/
│   │   ├── database.js
│   │   ├── db.js
│   │   └── server.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── teste.js
│
├── database/
│   ├── 01_criar_tabelas.sql
│   ├── 02_inserir_dados.sql
│   ├── 03_funcoes.sql
│   ├── 04_procedimentos.sql
│   ├── 05_triggers.sql
│   └── 06_consultas.sql
│
├── Documentação/
│   ├── DER_Booki.pgerd
│   └── DER_Booki.png
│
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── .gitignore
└── README.md

## 6. Pré-requisitos

Antes de executar o projeto, é necessário possuir:

- Node.js instalado.
- NPM (Node Package Manager).
- PostgreSQL instalado e em execução.
- pgAdmin 4 para gerenciamento do banco de dados.
- Um navegador web.

O ambiente de desenvolvimento utilizou PostgreSQL 18
e Node.js v24.14.0.

## 7. Configuração do banco de dados

### 7.1. Criar o banco de dados

Abra o pgAdmin 4 e conecte-se ao servidor PostgreSQL.

No Query Tool do banco postgres, execute:

```sql
CREATE DATABASE biblioteca_trabalho_final;
```

Atualize a lista de bancos de dados e selecione
biblioteca_trabalho_final.

### 7.2. Executar os scripts SQL

Abra o Query Tool do banco biblioteca_trabalho_final.

Localize os arquivos SQL disponíveis na pasta database
e execute cada arquivo separadamente, na seguinte ordem:

| Ordem | Arquivo | Finalidade |
|-------|---------|------------|
| 1 | 01_criar_tabelas.sql | Criar tabelas e restrições |
| 2 | 02_inserir_dados.sql | Inserir dados iniciais de demonstração |
| 3 | 03_funcoes.sql | Criar as funções do banco |
| 4 | 04_procedimentos.sql | Criar os procedimentos armazenados |
| 5 | 05_triggers.sql | Criar a função de trigger e o gatilho de estoque |
| 6 | 06_consultas.sql | Consultar e validar os dados |

O arquivo 06_consultas.sql é destinado à verificação dos dados,
não sendo obrigatório para iniciar a aplicação.

### 7.3. Tabelas do banco de dados

O banco de dados possui quatro tabelas principais:

- livros: armazena os dados das obras e suas quantidades.
- leitores: armazena os dados dos leitores cadastrados.
- emprestimos: registra empréstimos e devoluções.
- usuarios: armazena os dados dos usuários da aplicação.

### 7.4. Diagrama Entidade-Relacionamento

O diagrama apresenta a estrutura das tabelas, suas chaves
primárias, chaves estrangeiras e os relacionamentos
implementados no banco de dados do Booki.

![Diagrama Entidade-Relacionamento do Booki](Documentação/DER_Booki.png)

As tabelas livros e leitores possuem relacionamentos
de cardinalidade 1:N com a tabela emprestimos.

A tabela usuarios é destinada à autenticação dos usuários
e possui uma estrutura independente.

## 8. Configuração das variáveis de ambiente

Na pasta backend, localize o arquivo .env.example.

Crie uma cópia desse arquivo com o nome .env.

No terminal CMD do Windows, estando na pasta backend,
execute:

```cmd
copy .env.example .env
```

Configure o arquivo .env conforme o ambiente local:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=SUA_SENHA_POSTGRESQL
DB_NAME=biblioteca_trabalho_final

PORT=45000

JWT_SECRET=SUA_CHAVE_SECRETA
JWT_EXPIRES_IN=8h
```

Substitua DB_PASSWORD pela senha utilizada no PostgreSQL.

Substitua JWT_SECRET por uma chave secreta forte e exclusiva,
utilizada na assinatura e validação dos tokens JWT.

Para gerar uma chave aleatória, execute:

```cmd
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copie o resultado para a variável JWT_SECRET.

O arquivo .env contém informações confidenciais e não deve
ser compartilhado ou publicado em repositórios.

## 9. Instalação das dependências

Abra o terminal na pasta principal do projeto.

Acesse a pasta backend:

```cmd
cd backend
```

Instale as dependências:

```cmd
npm install
```

## 10. Execução do projeto

Ainda na pasta backend, execute:

```cmd
npm start
```

O servidor deverá apresentar uma mensagem semelhante a:

```text
Sistema de Biblioteca iniciado na porta 45000
```

Para executar em modo de desenvolvimento, utilize:

```cmd
npm run dev
```

Mantenha o terminal em execução enquanto estiver utilizando
o sistema.

### 10.1. Verificar a conexão com o banco de dados

Após iniciar o servidor, acesse no navegador:

http://localhost:45000/api/teste-banco

O sistema deverá retornar uma resposta semelhante a:
{
  "mensagem": "Conexão realizada com sucesso!",
  "banco": "biblioteca_trabalho_final"
}

## 11. Acesso à aplicação

Abra o navegador e acesse:

http://localhost:45000

O frontend é disponibilizado pelo próprio servidor Express,
não sendo necessário iniciar um servidor separado.

## 12. Cadastro e autenticação

No primeiro acesso:

1. Clique em "Criar uma conta".
2. Informe o nome, o e-mail e a senha.
3. Utilize uma senha com pelo menos oito caracteres.
4. Finalize o cadastro.
5. Realize o login com as credenciais cadastradas.

As senhas são armazenadas no banco de dados utilizando
hash gerado pela biblioteca bcryptjs.

Após o login, o servidor gera um token JWT utilizado
na autenticação das requisições aos recursos protegidos.

O script de inserção de dados não cria usuários com senhas
em texto puro. O cadastro deve ser realizado pela aplicação.

## 13. Endpoints da API

URL base:

http://localhost:45000/api

### 13.1. Autenticação

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /auth/cadastro | Cadastrar usuário |
| POST | /auth/login | Autenticar usuário |

### 13.2. Conexão com o banco

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /teste-banco | Verificar conexão com o banco de dados |

### 13.3. Livros

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /livros | Listar livros |
| POST | /livros | Cadastrar livro |
| PUT | /livros/:id | Atualizar livro |
| DELETE | /livros/:id | Excluir livro |
| GET | /livros/mais-emprestados | Consultar os cinco livros mais emprestados |

### 13.4. Leitores

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /leitores | Listar leitores |
| POST | /leitores | Cadastrar leitor |
| PUT | /leitores/:id | Atualizar leitor |
| DELETE | /leitores/:id | Excluir leitor |
| GET | /leitores/:id/emprestimos-ativos | Consultar total de empréstimos ativos |

### 13.5. Empréstimos

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /emprestimos | Listar empréstimos |
| POST | /emprestimos | Registrar empréstimo |
| PUT | /emprestimos/:id/devolver | Registrar devolução |
| GET | /emprestimos/atrasados | Consultar empréstimos atrasados |

### 13.6. Proteção dos endpoints

As rotas de livros, leitores e empréstimos exigem um
token JWT válido no cabeçalho da requisição:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

As rotas de cadastro, login e teste de conexão com
o banco podem ser acessadas sem autenticação.

## 14. Recursos implementados no banco de dados

### 14.1. Função GET /api/leitores/:id/emprestimos-ativos

total_emprestimos_ativos(p_id_leitor)

Responsável por contabilizar os empréstimos ativos
de determinado leitor.

### 14.2. Procedimento armazenado POST /api/emprestimos

registrar_emprestimo(p_id_leitor, p_id_livro)

Responsável por verificar a disponibilidade do livro
e registrar o empréstimo com prazo de sete dias.

### 14.3. Trigger Acionada indiretamente por POST /api/emprestimos e PUT /api/emprestimos/:id/devolver

trg_estoque

Executa a função sincronizar_estoque() automaticamente
antes da inserção de empréstimos ou da atualização
dos campos status e data_devolucao.

Ao registrar um empréstimo ativo, a quantidade disponível
é reduzida em uma unidade.

Ao registrar a devolução de um empréstimo ativo,
a quantidade disponível é aumentada em uma unidade.

## 15. Testes de autenticação

Foram realizados testes de acesso à rota de livros:

| Cenário | Resultado esperado |
|---------|--------------------|
| Acesso sem token | HTTP 401 - Unauthorized |
| Acesso com token inválido | HTTP 401 - Unauthorized |
| Acesso com token válido | HTTP 200 - OK |

Os três cenários apresentaram o comportamento esperado.

## 16. Validação da instalação em um banco de dados vazio

Para verificar a capacidade de instalação e execução do Booki em um novo ambiente, foi criado um banco de dados independente denominado `biblioteca_teste_instalacao`, utilizando PostgreSQL 18 e pgAdmin 4.

Os seis scripts SQL disponibilizados na pasta `database` foram executados na ordem estabelecida neste documento.

### 16.1. Resultados dos testes

| Teste realizado | Resultado |
|-----------------|-----------|
| Criação do banco de dados vazio | Aprovado |
| Criação das quatro tabelas | Aprovado |
| Inserção dos dados iniciais | Aprovado |
| Criação e execução da função | Aprovado |
| Criação e execução do procedimento armazenado | Aprovado |
| Criação e funcionamento da trigger | Aprovado |
| Execução das consultas SQL | Aprovado |
| Validação da consistência do estoque | Aprovado |
| Conexão do backend ao novo banco | Aprovado |
| Cadastro de usuário pela aplicação | Aprovado |
| Login e autenticação | Aprovado |
| Consulta dos livros, leitores e empréstimos | Aprovado |
| Registro de empréstimo pela interface | Aprovado |
| Registro de devolução pela interface | Aprovado |
| Atualização automática do estoque | Aprovado |
| Restauração da conexão com o banco original | Aprovado |

### 16.2. Validação do controle de estoque

Durante os testes, foi utilizado o livro Crime e Castigo, inicialmente com cinco exemplares disponíveis.

| Operação | Exemplares disponíveis | Empréstimos ativos do leitor |
|----------|------------------------|------------------------------|
| Situação inicial | 5 | 0 |
| Registro do empréstimo | 4 | 1 |
| Registro da devolução | 5 | 0 |

Os resultados confirmaram o funcionamento integrado da aplicação, da API REST, da função `total_emprestimos_ativos`, do procedimento `registrar_emprestimo` e da trigger `trg_estoque`.

### 16.3. Conclusão dos testes

Os testes demonstraram que a estrutura do banco de dados pode ser recriada por meio dos scripts SQL disponibilizados e que a aplicação pode operar utilizando um banco inicialmente vazio, após sua configuração e inicialização.

Após a conclusão dos testes, a conexão com o banco original `biblioteca_trabalho_final` foi restaurada com sucesso.

## 17. Solução de problemas

### Erro de conexão com o banco de dados

Verifique:

- Se o PostgreSQL está em execução.
- Se o banco de dados foi criado corretamente.
- Se os scripts SQL foram executados.
- Se as credenciais do arquivo .env estão corretas.

### Erro EADDRINUSE

Indica que a porta do servidor já está sendo utilizada.

Verifique se existe outro processo do Node.js em execução.

No CMD do Windows, utilize:

```cmd
netstat -ano | findstr :45000
```

Identifique o processo responsável pela porta antes de
encerrá-lo. Caso exista outra instância do Booki em execução,
finalize-a e inicie novamente o servidor.

### Erro de autenticação

Verifique se o usuário foi cadastrado corretamente
e se a chave JWT_SECRET está configurada.

Caso o token esteja expirado, realize o login novamente.

## 18. Registro de requisições e tratamento de erros

### 18.1. Registro das requisições HTTP

O backend utiliza um middleware responsável pelo registro
das requisições HTTP realizadas na aplicação.

São registradas as seguintes informações:

- Método HTTP.
- URL da requisição.
- Status HTTP da resposta.
- Tempo de resposta em milissegundos.

Os registros são apresentados no terminal do servidor,
facilitando o acompanhamento das operações e a identificação
de possíveis falhas.

### 18.2. Tratamento de erros

A aplicação utiliza funções auxiliares e um middleware
global para o tratamento e a padronização das respostas
de erro.

Os erros são retornados em formato JSON, utilizando
status HTTP adequados à situação identificada.

Entre os principais status utilizados estão:

| Status | Descrição |
|--------|-----------|
| 200 | Operação realizada com sucesso |
| 201 | Registro criado com sucesso |
| 400 | Dados ou requisição inválidos |
| 401 | Acesso não autorizado |
| 404 | Recurso ou rota não encontrada |
| 409 | Conflito relacionado à operação |
| 500 | Erro interno do servidor |

## 19. Considerações finais

O Booki foi desenvolvido para integrar conhecimentos
de desenvolvimento web, banco de dados relacional,
API REST, autenticação e automatização de operações
por meio de funções, procedimentos e triggers.

O projeto possui finalidade acadêmica.
