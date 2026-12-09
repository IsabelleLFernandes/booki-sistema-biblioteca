const API = "/api";

let token = sessionStorage.getItem("biblioteca_token") || "";
let books = [];
let readers = [];
let loans = [];
let page = "livros";
let editing = null;
let mode = "login";

const $ = id => document.getElementById(id);

// MENSAGENS
function notice(message) {
    $("notice").textContent = message || "";
}

// COMUNICAÇÃO COM A API
async function request(path, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    };

    let res;

    try {
        res = await fetch(API + path, {
            ...options,
            headers: { ...headers, ...options.headers }
        });
    } catch {
        throw Error("Não foi possível conectar à API do Booki.");
    }

    const data = await res.json().catch(() => ({}));

    if (res.status === 401) {
        logout();
        throw Error("Sessão expirada. Faça login novamente.");
    }

    if (!res.ok) {
        throw Error(data.erro || "Falha na operação.");
    }

    return data;
}

// AUTENTICAÇÃO
function logout() {
    token = "";
    sessionStorage.removeItem("biblioteca_token");
    sessionStorage.removeItem("biblioteca_nome");

    $("app").classList.add("hidden");
    $("auth").classList.remove("hidden");
}

function loggedIn() {
    $("auth").classList.add("hidden");
    $("app").classList.remove("hidden");

    $("userName").textContent =
        sessionStorage.getItem("biblioteca_nome") || "Usuário";

    showPage("livros");
}

// ALTERNAR LOGIN E CADASTRO
$("toggleAuth").onclick = () => {
    mode = mode === "login" ? "cadastro" : "login";

    $("authTitle").textContent =
        mode === "login" ? "Acessar biblioteca" : "Criar conta";

    $("authNome").classList.toggle("hidden", mode === "login");
    $("authNome").required = mode === "cadastro";

    $("toggleAuth").textContent =
        mode === "login" ? "Criar uma conta" : "Já tenho uma conta";

    $("authMessage").textContent = "";
};

// ENVIAR LOGIN OU CADASTRO
$("authForm").onsubmit = async evento => {
    evento.preventDefault();

    try {
        const payload = {
            email: $("authEmail").value,
            senha: $("authSenha").value,
            ...(mode === "cadastro"
                ? { nome: $("authNome").value }
                : {})
        };

        const data = await request("/auth/" + mode, {
            method: "POST",
            body: JSON.stringify(payload)
        });

        if (mode === "cadastro") {
            $("toggleAuth").click();
            $("authMessage").textContent =
                "Conta criada. Faça login.";
            return;
        }

        token = data.token;

        sessionStorage.setItem("biblioteca_token", token);
        sessionStorage.setItem(
            "biblioteca_nome",
            data.usuario?.nome || "Usuário"
        );

        loggedIn();

    } catch (erro) {
        $("authMessage").textContent = erro.message;
    }
};

$("logout").onclick = logout;

// NAVEGAÇÃO
document.querySelectorAll(".nav").forEach(botao => {
    botao.onclick = () => showPage(botao.dataset.page);
});

function showPage(next) {
    page = next;

    document.querySelectorAll(".nav").forEach(botao => {
        botao.classList.toggle(
            "active",
            botao.dataset.page === next
        );
    });

    ["livros", "leitores", "emprestimos", "inicio", "config"]
        .forEach(p => {
            $(p + "Page").classList.toggle("hidden", p !== next);
        });

    const labels = {
        livros: [
            "Meu Acervo",
            "Gerencie obras e exemplares da Biblioteca Central.",
            "＋ Adicionar nova obra"
        ],
        leitores: [
            "Leitores",
            "Cadastre e consulte os leitores da biblioteca.",
            "＋ Adicionar leitor"
        ],
        emprestimos: [
            "Empréstimos",
            "Registre empréstimos e devoluções.",
            "＋ Novo empréstimo"
        ],
        inicio: [
            "Início",
            "Bem-vindo à Biblioteca Central.",
            ""
        ],
        config: [
            "Configurações",
            "Informações da aplicação.",
            ""
        ]
    };

    $("pageTitle").textContent = labels[next][0];
    $("pageDescription").textContent = labels[next][1];
    $("addButton").textContent = labels[next][2];

    $("addButton").classList.toggle(
        "hidden",
        !labels[next][2]
    );

    $("apiLabel").textContent = API;

    notice("");

    if (next === "livros") loadBooks();
    if (next === "leitores") loadReaders();
    if (next === "emprestimos") loadLoans();
    
    if (next === "inicio") {
        loadDashboard();
        loadMostBorrowed();
        loadOverdueLoans();
    }
}

// DASHBOARD - PÁGINA INÍCIO
async function loadDashboard() {  // Carrega os dados do dashboard
    try {
        const [livros, leitores, emprestimos] = await Promise.all([ 
            request("/livros"),
            request("/leitores"),
            request("/emprestimos")
        ]);

        const totalLivros = livros.length;
        const totalLeitores = leitores.length;

        const emprestimosAtivos = emprestimos.filter(
            emprestimo => emprestimo.status === "ativo"
        ).length;

        const livrosDisponiveis = livros.reduce(
            (total, livro) =>
                total + Number(livro.quantidade_disponivel || 0),
            0
        );

        $("totalLivros").textContent = totalLivros;
        $("totalLeitores").textContent = totalLeitores;
        $("emprestimosAtivos").textContent = emprestimosAtivos;
        $("livrosDisponiveis").textContent = livrosDisponiveis;


        // Exibir os últimos empréstimos
        const tbody = $("dashboardLoans");

        tbody.replaceChildren();

        const ultimosEmprestimos = [...emprestimos]
            .sort((a, b) =>
                b.id_emprestimo - a.id_emprestimo
            )
            .slice(0, 5);

        for (const emprestimo of ultimosEmprestimos) {
            const tr = document.createElement("tr");

            const dados = [
                emprestimo.leitor,
                emprestimo.livro,
                date(emprestimo.data_emprestimo),
                date(emprestimo.data_prevista),
                emprestimo.status
            ];

            for (const valor of dados) {
                const td = document.createElement("td");
                td.textContent = valor ?? "-";
                tr.append(td);
            }

            tbody.append(tr);
        }

        if (!ultimosEmprestimos.length) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");

            td.colSpan = 5;
            td.textContent = "Nenhum empréstimo encontrado.";

            tr.append(td);
            tbody.append(tr);
        }

    } catch (erro) {
        notice(erro.message);
    }
}

$("addButton").onclick = () => {
    if (page === "emprestimos") {
        Promise.all([loadBooks(), loadReaders()])
            .then(() => openForm(page))
            .catch(erro => notice(erro.message));
    } else {
        openForm(page);
    }
};

// CAMPOS DOS FORMULÁRIOS
const fieldSets = {
    livros: [
        ["titulo", "Título", "text", true], 
        ["autor", "Autor", "text", true],
        ["editora", "Editora", "text", false],
        ["ano_publicacao", "Ano de publicação", "number", true],
        ["isbn", "ISBN", "number"],
        ["quantidade_total", "Quantidade total", "number", true]
    ],
    
leitores: [
    ["nome", "Nome", "text", true],
    ["cpf", "CPF", "text", true],
    ["email", "E-mail", "email", false],
    ["telefone", "Telefone", "text", false]
],

    emprestimos: [
        ["id_leitor", "Leitor", "select", true],
        ["id_livro", "Livro", "select", true]
    ]
};

// ABRIR FORMULÁRIO
function openForm(type, item = null) {
    editing = {
        type,
        id: item?.id_livro ?? item?.id_leitor ?? null
    };

    const nomes = {
        livros: "livro",
        leitores: "leitor",
        emprestimos: "empréstimo"
    };

    $("modalTitle").textContent =
        (item ? "Editar " : "Cadastrar ") + nomes[type];

    $("formFields").replaceChildren();

    for (const [key, label, inputType, required] of fieldSets[type]) {
        const wrap = document.createElement("label");
        wrap.textContent = label;

        let input;

        if (inputType === "select") {
            input = document.createElement("select");

            const values = key === "id_leitor" ? readers : books;

            for (const v of values) {
                const option = document.createElement("option");

                option.value = key === "id_leitor"
                    ? v.id_leitor
                    : v.id_livro;

                option.textContent = key === "id_leitor"
                    ? v.nome
                    : `${v.titulo} (${v.quantidade_disponivel} disponíveis)`;

                if (
                    key === "id_livro" &&
                    v.quantidade_disponivel <= 0
                ) {
                    option.disabled = true;
                }

                input.append(option);
            }

        } else {
            input = document.createElement("input");
            input.type = inputType;
            input.value = item?.[key] ?? "";

            if (inputType === "number") {
                input.min = key === "quantidade_total" ? "0" : "1";
            }
        }

        // Adiciona o maxlength apenas se ele foi definido

        input.name = key;
        input.required = !!required;
        // if (maxLength !== undefined && inputType === "text") {
        //     input.maxLength = maxLength;
        // }

        wrap.append(input);
        $("formFields").append(wrap);
    }

    $("modal").showModal();
}

// FECHAR FORMULÁRIO
$("closeModal").onclick = () => $("modal").close();
$("cancelModal").onclick = () => $("modal").close();

// SALVAR CADASTRO OU EDIÇÃO
$("recordForm").onsubmit = async evento => {
    evento.preventDefault();

    const form = new FormData(evento.target);
    const payload = Object.fromEntries(form);

    for (const key of [
        "ano_publicacao",
        "quantidade_total",
        "id_leitor",
        "id_livro"
    ]) {
        if (key in payload) {
            payload[key] = Number(payload[key]);
        }
    }

    const { type, id } = editing;

    const path = type === "emprestimos"
        ? "/emprestimos"
        : `/${type}${id ? "/" + id : ""}`;

    try {
        await request(path, {
            method: type === "emprestimos"
                ? "POST"
                : id ? "PUT" : "POST",
            body: JSON.stringify(payload)
        });

       
$("modal").close();

if (id) {
    mostrarMensagem("Registro atualizado com sucesso!");
} else {
    mostrarMensagem("Registro cadastrado com sucesso!");
}


showPage(type);


    } catch (erro) {
        notice(erro.message);
    }
};

// CONSULTAR LIVROS
async function loadBooks() {
    try {
        books = await request("/livros");
        renderBooks();
    } catch (erro) {
        notice(erro.message);
    }
}

// EXIBIR LIVROS
function renderBooks() {
    const query = $("searchBooks").value.toLocaleLowerCase("pt-BR");
    const filter = $("availabilityFilter").value;

    const list = books.filter(livro => {
        const texto = [
            livro.titulo,
            livro.autor,
            livro.isbn
        ].join(" ").toLocaleLowerCase("pt-BR");

        const corresponde = texto.includes(query);

        const disponibilidade =
            filter === "all" ||
            (filter === "available"
                ? livro.quantidade_disponivel > 0
                : livro.quantidade_disponivel <= 0);

        return corresponde && disponibilidade;
    });

    // INDICADORES
    $("totalObras").textContent = books.length;

    $("totalExemplares").textContent = books.reduce(
        (total, livro) => total + Number(livro.quantidade_total),
        0
    );

    $("totalDisponiveis").textContent = books.reduce(
        (total, livro) => total + Number(livro.quantidade_disponivel),
        0
    );

    const tbody = $("booksRows");
    tbody.replaceChildren();

    for (const livro of list) {
        const tr = document.createElement("tr");

        const cover = document.createElement("div");
        cover.className = "cover";
        cover.textContent = "▤";

        const coverTd = document.createElement("td");
        coverTd.append(cover);
        tr.append(coverTd);

        cell(
            tr,
            livro.titulo,
            true,
            livro.isbn
                ? "ISBN: " + livro.isbn
                : "ISBN não informado"
        );

        cell(tr, livro.autor);
        cell(tr, livro.editora || "—");
        cell(tr, "Biblioteca Central");

        cell(
            tr,
            `${livro.quantidade_disponivel} de ${livro.quantidade_total}`
        );

        const actions = document.createElement("td");
        actions.className = "actions";

        action(
            actions,
            "Editar",
            () => openForm("livros", livro)
        );

        action(
            actions,
            "Excluir",
            () => remove("livros", livro.id_livro),
            true
        );

        tr.append(actions);
        tbody.append(tr);
    }

    if (!list.length) {
        empty(tbody, 7, "Nenhum livro encontrado.");
    }
}

// FILTROS
$("searchBooks").oninput = renderBooks;
$("availabilityFilter").onchange = renderBooks;

// CONSULTAR LEITORES
async function loadReaders() {
    try {
        readers = await request("/leitores");
        renderReaders();
    } catch (erro) {
        notice(erro.message);
    }
}

function renderReaders() {
    const tbody = $("readersRows");
    tbody.replaceChildren();

    const q = $("searchReaders").value.toLowerCase();

    const list = readers.filter(leitor =>
        (leitor.nome + " " + (leitor.email || ""))
            .toLowerCase()
            .includes(q)
    );

    for (const leitor of list) {
        const tr = document.createElement("tr");

        [
            leitor.id_leitor,
            leitor.nome,
            leitor.email || "—",
            leitor.telefone || "—"
        ].forEach(valor => cell(tr, valor));

        const td = document.createElement("td");
        td.className = "actions";

        action(
            td,
            "Editar",
            () => openForm("leitores", leitor)
        );

        action(
            td,
            "Excluir",
            () => remove("leitores", leitor.id_leitor),
            true
        );

        tr.append(td);
        tbody.append(tr);
    }

    if (!list.length) {
        empty(tbody, 5, "Nenhum leitor encontrado.");
    }
}

$("searchReaders").oninput = renderReaders;

// CONSULTAR EMPRÉSTIMOS
async function loadLoans() {
    try {
        [loans, books, readers] = await Promise.all([
            request("/emprestimos"),
            request("/livros"),
            request("/leitores")
        ]);

        const tbody = $("loansRows");
        tbody.replaceChildren();

        for (const emprestimo of loans) {
            const tr = document.createElement("tr");

            [
                emprestimo.id_emprestimo,
                emprestimo.leitor,
                emprestimo.livro,
                date(emprestimo.data_emprestimo),
                date(emprestimo.data_prevista),
                emprestimo.data_devolucao
                   ? date(emprestimo.data_devolucao)
                   : "—"
            ].forEach(valor => cell(tr, valor));

            const td = document.createElement("td");
            const status = document.createElement("span");

            status.className = "status " + emprestimo.status;
            status.textContent = emprestimo.status;

            td.append(status);
            tr.append(td);

            const actions = document.createElement("td");

            if (emprestimo.status === "ativo") {
                action(
                    actions,
                    "Registrar devolução",
                    () => returnLoan(emprestimo.id_emprestimo)
                );
            }

            tr.append(actions);
            tbody.append(tr);
        }

        if (!loans.length) {
            empty(tbody, 8, "Nenhum empréstimo registrado.");
        }

    } catch (erro) {
        notice(erro.message);
    }
}

// FORMATAR DATA
function date(valor) {
    return valor
        ? String(valor).slice(0, 10).split("-").reverse().join("/")
        : "—";
}

// CRIAR CÉLULA DA TABELA
function cell(tr, value, strong = false, subtitle = "") {
    const td = document.createElement("td");

    if (strong) {
        const b = document.createElement("strong");
        b.textContent = value ?? "";
        td.append(b);

        if (subtitle) {
            const small = document.createElement("small");
            small.textContent = subtitle;
            td.append(small);
        }
    } else {
        td.textContent = value ?? "—";
    }

    tr.append(td);
}

// CRIAR BOTÃO DE AÇÃO
function action(parent, label, callback, danger = false) {
    const btn = document.createElement("button");
    btn.textContent = label;

    if (danger) {
        btn.className = "danger";
    }

    btn.onclick = callback;
    parent.append(btn);
}

// TABELA VAZIA
function empty(tbody, columns, message) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");

    td.colSpan = columns;
    td.textContent = message;

    tr.append(td);
    tbody.append(tr);
}

// EXCLUIR REGISTRO
async function remove(type, id) {
    const confirmou = await confirmarExclusao();

    if (!confirmou) {
        return;
    }

    try {
        await request(`/${type}/${id}`, {
            method: "DELETE"
        });

        showPage(type);
        mostrarMensagem("Registro excluído com sucesso!");

    } catch (erro) {
        notice(erro.message);
    }
}

function confirmarExclusao(
    mensagem = "Deseja realmente excluir este registro?",
    textoBotao = "Excluir",
    titulo = "Confirmar exclusão"
) {

    return new Promise((resolve) => {
        const fundo = document.createElement("div");
        fundo.className = "modal-confirmacao";

        fundo.innerHTML = `
            <div class="caixa-confirmacao">
                <h2>${titulo}</h2>
                <p>${mensagem}</p>

                <div class="botoes-confirmacao">
                    <button type="button" id="cancelarExclusao">
                        Cancelar
                    </button>
                    <button type="button" id="confirmarExclusao"
                        class="${textoBotao === 'Confirmar devolucao' ? 'botao-devolucao' : ''}">
                        ${textoBotao}
                        </button>
                </div>
            </div>
        `;

        document.body.appendChild(fundo);

        fundo.querySelector("#cancelarExclusao")
            .onclick = () => {
                fundo.remove();
                resolve(false);
            };

        fundo.querySelector("#confirmarExclusao")
            .onclick = () => {
                fundo.remove();
                resolve(true);
            };
    });
}

function mostrarMensagem(mensagem) {
    const aviso = document.createElement("div");

    aviso.className = "mensagem-sucesso";
    aviso.textContent = mensagem;

    document.body.appendChild(aviso);

    setTimeout(() => {
        aviso.remove();
    }, 3000);
}

// REGISTRAR DEVOLUÇÃO
async function returnLoan(id) {
    const confirmou = await confirmarExclusao(
    "Deseja realmente registrar a devolução deste livro?",
    "Confirmar devolução",
    "Confirmar devolução"
);


if (!confirmou) {
    return;
}


    try {
        await request(`/emprestimos/${id}/devolver`, {
            method: "PUT"
        });

        showPage("emprestimos");
        mostrarMensagem("Devolução registrada com sucesso!");

    } catch (erro) {
        notice(erro.message);
    }
}

// INICIAR SISTEMA
if (token) {
    loggedIn();
}


// LIVROS MAIS EMPRESTADOS
async function loadMostBorrowed() {
    try {
        const livros = await request(
            "/livros/mais-emprestados"
        );

        const tbody = $("mostBorrowedRows");
        tbody.replaceChildren();

        livros.forEach((livro, index) => {
            const tr = document.createElement("tr");

            const posicao = document.createElement("td");
            
            const medalhas = ["1°", "2°", "3°"];

            posicao.textContent =
            medalhas[index] || `${index + 1}º`;


            const titulo = document.createElement("td");
            titulo.textContent = livro.titulo;

            const total = document.createElement("td");
            total.textContent = livro.total_emprestimos;

            tr.append(posicao, titulo, total);
            tbody.append(tr);
        });

    } catch (erro) {
        notice(erro.message);
    }
}

// EMPRÉSTIMOS ATRASADOS
async function loadOverdueLoans() {
    try {
        const emprestimos = await request(
            "/emprestimos/atrasados"
        );

        const tbody = $("overdueRows");
        tbody.replaceChildren();

        if (emprestimos.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");

            td.colSpan = 4;
            td.textContent =
                "Nenhum empréstimo atrasado.";

            tr.append(td);
            tbody.append(tr);
            return;
        }

        emprestimos.forEach(emprestimo => {
            const tr = document.createElement("tr");

            const leitor = document.createElement("td");
            leitor.textContent = emprestimo.leitor;

            const livro = document.createElement("td");
            livro.textContent = emprestimo.livro;

            const previsao = document.createElement("td");

            const data = String(
                emprestimo.data_previsao
            ).slice(0, 10);

            const [ano, mes, dia] = data.split("-");

            previsao.textContent =
                `${dia}/${mes}/${ano}`;

            const atraso = document.createElement("td");

            atraso.textContent =
                `${emprestimo.dias_atraso} dia(s)`;

            tr.append(
                leitor,
                livro,
                previsao,
                atraso
            );

            tbody.append(tr);
        });

    } catch (erro) {
        notice(erro.message);
    }
}