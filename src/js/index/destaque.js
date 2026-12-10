let digimonAtual = 0;
let paginaDestaque = 0;
let listaDestaque = [];
let totalPaginasDestaque = 1;
let carregandoDestaque = false;

const botaoAnterior = document.querySelector(".botao-anterior");
const botaoProximo = document.querySelector(".botao-proximo");

if (botaoAnterior && botaoProximo) {
    const imagem = document.querySelector(".card-destaque > img");
    const nome = document.querySelector(".info-destaque h3");
    const id = document.querySelector(".info-destaque .id-digimon");
    const nivel = document.querySelector(".info-destaque .cat-digimon");
    const tipo = document.querySelector(".tipo-digimon");
    const areas = document.querySelector(".areas-digimon");
    const descricao = document.querySelector(".descr-digimon");
    const habilidades = document.querySelectorAll(".habilidade");
    const indicadores = document.querySelectorAll(".bolinha");

    async function atualizarDigimon() {
        const digimon = listaDestaque[digimonAtual];

        if (!digimon) return;

        nome.textContent = digimon.name;
        id.textContent = `#${String(digimon.id).padStart(3, "0")}`;
        imagem.src = digimon.image || digimon.images?.[0]?.href || "";
        imagem.alt = digimon.name;

        nivel.textContent = "Nível: Carregando...";
        tipo.textContent = "Tipo: Carregando...";
        areas.textContent = "Áreas: Carregando...";
        descricao.textContent = "Carregando informações...";

        habilidades.forEach(elemento => {
            elemento.hidden = true;
        });

        indicadores.forEach((bolinha, indice) => {
            bolinha.classList.toggle(
                "ativa",
                indice === digimonAtual % indicadores.length
            );
        });

        try {
            const resposta = await fetch(
                `https://digi-api.com/api/v1/digimon/${digimon.id}`
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível carregar o Digimon.");
            }

            const dados = await resposta.json();

            imagem.src = dados.images?.[0]?.href || imagem.src;

            nivel.textContent =
                "Nível: " +
                (dados.levels?.map(item => item.level).filter(Boolean).join(", ") ||
                    "Não informado");

            tipo.textContent =
                "Tipo: " +
                (dados.types?.map(item => item.type).filter(Boolean).join(", ") ||
                    "Não informado");

            areas.textContent =
                "Áreas: " +
                (dados.fields?.map(item => item.field).filter(Boolean).join(", ") ||
                    "Não informado");

            descricao.textContent =
                dados.descriptions?.find(item => item.language === "en_us")?.description ||
                dados.descriptions?.[0]?.description ||
                "Descrição indisponível.";

            habilidades.forEach((elemento, indice) => {
                const habilidade = dados.skills?.[indice];

                elemento.hidden = !habilidade;

                if (habilidade) {
                    elemento.querySelector("h5").textContent =
                        habilidade.skill || "Habilidade";

                    elemento.querySelector("p").textContent =
                        habilidade.description || "Descrição indisponível.";
                }
            });

        } catch (erro) {
            console.error("Erro ao carregar informações do destaque:", erro);
            descricao.textContent = "Não foi possível carregar as informações.";
        }
    }

    async function carregarPaginaDestaque(pagina, ultimo = false) {
        if (carregandoDestaque) return;

        carregandoDestaque = true;
        botaoAnterior.disabled = true;
        botaoProximo.disabled = true;

        try {
            const resposta = await fetch(
                `https://digi-api.com/api/v1/digimon?page=${pagina}&pageSize=20`
            );

            if (!resposta.ok) {
                throw new Error("Erro ao consultar a Digi-API.");
            }

            const dados = await resposta.json();

            if (!dados.content?.length) {
                throw new Error("Nenhum Digimon encontrado.");
            }

            listaDestaque = dados.content;
            paginaDestaque = pagina;
            totalPaginasDestaque = dados.pageable?.totalPages || 1;

            digimonAtual = ultimo ? listaDestaque.length - 1 : 0;

            await atualizarDigimon();

        } catch (erro) {
            console.error("Erro ao carregar página do destaque:", erro);
            descricao.textContent = "Não foi possível carregar os Digimons.";
        } finally {
            carregandoDestaque = false;

            botaoAnterior.disabled =
                paginaDestaque === 0 && digimonAtual === 0;

            botaoProximo.disabled =
                paginaDestaque >= totalPaginasDestaque - 1 &&
                digimonAtual >= listaDestaque.length - 1;
        }
    }

    botaoProximo.addEventListener("click", async () => {
        if (carregandoDestaque || !listaDestaque.length) return;

        if (digimonAtual < listaDestaque.length - 1) {
            digimonAtual++;
            await atualizarDigimon();
        } else if (paginaDestaque < totalPaginasDestaque - 1) {
            await carregarPaginaDestaque(paginaDestaque + 1);
        }

        botaoAnterior.disabled =
            paginaDestaque === 0 && digimonAtual === 0;

        botaoProximo.disabled =
            paginaDestaque >= totalPaginasDestaque - 1 &&
            digimonAtual >= listaDestaque.length - 1;
    });

    botaoAnterior.addEventListener("click", async () => {
        if (carregandoDestaque || !listaDestaque.length) return;

        if (digimonAtual > 0) {
            digimonAtual--;
            await atualizarDigimon();
        } else if (paginaDestaque > 0) {
            await carregarPaginaDestaque(paginaDestaque - 1, true);
        }

        botaoAnterior.disabled =
            paginaDestaque === 0 && digimonAtual === 0;

        botaoProximo.disabled =
            paginaDestaque >= totalPaginasDestaque - 1 &&
            digimonAtual >= listaDestaque.length - 1;
    });

    carregarPaginaDestaque(0);
}
