import {obterFavoritos,alternarFavorito} from "./gerenciador.js";

const cardsFavoritos = document.querySelector("#cards-favoritos");
const mensagemVazia = document.querySelector("#mensagem-vazia");

function renderizarFavoritos() {
    if (!cardsFavoritos || !mensagemVazia) return;

    const favoritos = obterFavoritos();

    cardsFavoritos.replaceChildren();

    mensagemVazia.hidden = favoritos.length > 0;

    favoritos.forEach(digimon => {
        const card = document.createElement("a");

        card.classList.add("card-digimon");
        card.href = `detalhes.html?id=${digimon.id}`;

        const id = document.createElement("p");
        id.classList.add("id-digimon");
        id.textContent = `#${String(digimon.id).padStart(3, "0")}`;

        const favorito = document.createElement("span");
        favorito.classList.add(
            "material-symbols-outlined",
            "botao-favorito",
            "favoritado"
        );

        favorito.textContent = "favorite";
        favorito.setAttribute("role", "button");
        favorito.setAttribute("tabindex", "0");
        favorito.setAttribute("aria-label", "Remover dos favoritos");

        favorito.addEventListener("click", evento => {
            evento.preventDefault();
            evento.stopPropagation();

            alternarFavorito(digimon);
            renderizarFavoritos();
        });

        favorito.addEventListener("keydown", evento => {
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                evento.stopPropagation();

                alternarFavorito(digimon);
                renderizarFavoritos();
            }
        });

        const imagem = document.createElement("img");
        imagem.src = digimon.image;
        imagem.alt = digimon.name;
        imagem.loading = "lazy";

        const nome = document.createElement("h3");
        nome.classList.add("nome-digimon");
        nome.textContent = digimon.name;

        const atributo = document.createElement("div");
        atributo.classList.add("atributo");
        atributo.textContent = digimon.attribute;

        card.append(id, favorito, imagem, nome, atributo);

        cardsFavoritos.appendChild(card);
    });
}

renderizarFavoritos();
