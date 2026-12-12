import { obterFavoritos } from "../favoritos/gerenciador.js";

const nomeUsuario = document.querySelector("#nome-usuario");
const descricaoUsuario = document.querySelector("#descricao-usuario");
const totalFavoritos = document.querySelector("#total-favoritos");
const botaoEditar = document.querySelector("#botao-editar");

const CHAVE_PERFIL = "perfilDigianalyzer";

function carregarPerfil() {
    const perfilSalvo = JSON.parse(
        localStorage.getItem(CHAVE_PERFIL)
    ) || {};

    nomeUsuario.textContent = perfilSalvo.nome || "Treinador Digimon";
    descricaoUsuario.textContent =
        perfilSalvo.descricao || "Explorando o Mundo Digital!";
}

function atualizarEstatisticas() {
    const favoritos = obterFavoritos();

    totalFavoritos.textContent = favoritos.length;
}

function editarPerfil() {
    const nomeAtual = nomeUsuario.textContent;
    const descricaoAtual = descricaoUsuario.textContent;

    const novoNome = prompt("Digite seu nome:", nomeAtual);

    if (novoNome === null) return;

    if (!novoNome.trim()) {
        alert("O nome não pode ficar vazio.");
        return;
    }

    const novaDescricao = prompt(
        "Digite uma descrição para seu perfil:",
        descricaoAtual
    );

    if (novaDescricao === null) return;

    const perfil = {
        nome: novoNome.trim(),
        descricao: novaDescricao.trim()
    };

    localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil));

    carregarPerfil();
}

botaoEditar.addEventListener("click", editarPerfil);

carregarPerfil();
atualizarEstatisticas();
