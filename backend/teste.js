
const http = require("http");

// Criar servidor de teste
const servidor = http.createServer((req, res) => {
    res.end("Servidor funcionando corretamente!");
});

// Iniciar servidor na porta 45000
servidor.listen(45000, () => {
    console.log("Servidor iniciado na porta 45000");
});

// Mostrar possíveis erros
servidor.on("error", (erro) => {
    console.error("Erro no servidor:", erro.code);
});
