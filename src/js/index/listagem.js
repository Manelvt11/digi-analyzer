import {verificarFavorito,alternarFavorito} from "../favoritos/gerenciador.js";

const campoBusca = document.querySelector(".content-busca input");
const botaoBusca = document.querySelector(".content-busca button");
const listaCards = document.querySelector(".cards-digimons:not(#cards-surpresa)");
const listaDigimonsCategoria = document.querySelector(".lista-categorias");

const listaAtual = listaCards || listaDigimonsCategoria;

let paginaAtual = 0;
let totalPaginas = 1;
let termoAtual = "";

let ordenacaoAtual = "padrao";
let resultadosAtuais = [];

const cacheResultadosTipo = new Map();

const parametros = new URLSearchParams(window.location.search);
const nivelSelecionado = (parametros.get("nivel") || "todos").toLowerCase();

let controlesPaginacao = null;
let controlesOrdenacao = null;

let atributoSelecionado = "";
let tipoSelecionado = "";
let nivelFiltroSelecionado = "";

const niveisAPI = {
    rookie: "Child",
    champion: "Adult",
    ultimate: "Perfect",
    mega: "Ultimate"
};

const cacheDetalhes = new Map();

async function buscarDetalhesLista(id) {
    if (cacheDetalhes.has(id)) {
        return cacheDetalhes.get(id);
    }

    const resposta = await fetch(
        `https://digi-api.com/api/v1/digimon/${id}`
    );

    if (!resposta.ok) {
        throw new Error("Erro ao carregar detalhes do Digimon.");
    }

    const detalhes = await resposta.json();
    cacheDetalhes.set(id, detalhes);

    return detalhes;
}

async function carregarDetalhesEmLotes(digimons, limite = 20) {
    const resultados = new Array(digimons.length);
    let proximo = 0;

    async function trabalhador() {
        while (proximo < digimons.length) {
            const indice = proximo++;
            const digimon = digimons[indice];

            const detalhes = await buscarDetalhesLista(digimon.id);

            resultados[indice] = {
                ...digimon,
                detalhes
            };
        }
    }

    const trabalhadores = Array.from(
        { length: Math.min(limite, digimons.length) },
        () => trabalhador()
    );

    await Promise.all(trabalhadores);

    return resultados;
}

if (listaAtual) {
    controlesOrdenacao = document.createElement("div");
    controlesOrdenacao.classList.add("controles-ordenacao");

    controlesOrdenacao.innerHTML = `
        <label>
            Ordenar por:
            <select id="ordenar-digimons">
                <option value="padrao">Padrão</option>
                <option value="nome">Nome (A-Z)</option>
                <option value="id">ID (menor para maior)</option>
                <option value="nivel">Nível</option>
                <option value="lancamento">Lançamento</option>
            </select>
        </label>

        ${listaCards ? `
            <label>
                Nível:
                <select id="filtrar-nivel">
                    <option value="">Todos</option>
                    <option value="rookie">Rookie</option>
                    <option value="champion">Champion</option>
                    <option value="ultimate">Ultimate</option>
                    <option value="mega">Mega</option>
                </select>
            </label>
        ` : ""}

        <label>
            Atributo:
            <select id="filtrar-atributo">
                <option value="">Todos</option>
            </select>
        </label>

        <label>
            Tipo:
            <select id="filtrar-tipo">
                <option value="">Todos</option>
            </select>
        </label>
    `;

    const seletorOrdenacao = controlesOrdenacao.querySelector(
        "#ordenar-digimons"
    );

    const seletorAtributo = controlesOrdenacao.querySelector(
        "#filtrar-atributo"
    );

    const seletorTipo = controlesOrdenacao.querySelector(
        "#filtrar-tipo"
    );

    const seletorNivel = controlesOrdenacao.querySelector(
        "#filtrar-nivel"
    );

    ordenacaoAtual = localStorage.getItem("ordenacaoDigimons") || "padrao";
    seletorOrdenacao.value = ordenacaoAtual;

    seletorOrdenacao.addEventListener("change", function () {
        ordenacaoAtual = this.value;

        localStorage.setItem("ordenacaoDigimons", ordenacaoAtual);

        pesquisarDigimons(paginaAtual);
    });

    seletorAtributo.addEventListener("change", function () {
        atributoSelecionado = this.value;
        pesquisarDigimons(0);
    });

    seletorTipo.addEventListener("change", function () {
        tipoSelecionado = this.value;
        pesquisarDigimons(0);
    });

    seletorNivel?.addEventListener("change", function () {
        nivelFiltroSelecionado = this.value;
        pesquisarDigimons(0);
    });

    listaAtual.insertAdjacentElement("beforebegin", controlesOrdenacao);
}

if (listaAtual) {
    controlesPaginacao = document.createElement("div");
    controlesPaginacao.classList.add("paginacao-digimons");

    listaAtual.insertAdjacentElement("afterend", controlesPaginacao);
}

async function pesquisarDigimons(pagina = 0) {
    if (!listaAtual) return;

    paginaAtual = pagina;
    listaAtual.replaceChildren();

    const carregando = document.createElement("p");

    carregando.textContent = tipoSelecionado
        ? "Buscando Digimons em todo o catálogo..."
        : "Carregando Digimons...";

    listaAtual.appendChild(carregando);

    try {
        const termo = termoAtual.trim();
        const pesquisaPorId = termo && /^\d+$/.test(termo);

        let resultados = [];

        if (pesquisaPorId) {
            const resposta = await fetch(
                `https://digi-api.com/api/v1/digimon/${Number(termo)}`
            );

            if (!resposta.ok) {
                throw new Error("Digimon não encontrado.");
            }

        const digimon = await resposta.json();
                
        const nivelCompativel =
            !listaDigimonsCategoria ||
            nivelSelecionado === "todos" ||
            digimon.levels?.some(
                item => item.level === niveisAPI[nivelSelecionado]
            );
        
        const tipoCompativel =
            !tipoSelecionado ||
            digimon.types?.some(item =>
                item.type?.trim().toLowerCase() ===
                tipoSelecionado.trim().toLowerCase()
            );
        
        const atributoCompativel =
            !atributoSelecionado ||
            digimon.attributes?.some(item =>
                item.attribute?.trim().toLowerCase() ===
                atributoSelecionado.trim().toLowerCase()
            );
        
        if (!nivelCompativel || !tipoCompativel || !atributoCompativel) {
            resultados = [];
        } else {
            resultados = [{
                ...digimon,
                detalhes: digimon
            }];
        }
        
        totalPaginas = 1;

        } else {
            const consultaBase = new URLSearchParams({
                pageSize: 100
            });

            if (termo) {
                consultaBase.set("name", termo);
            }

            if (atributoSelecionado) {
                consultaBase.set("attribute", atributoSelecionado);
            }

            if (listaDigimonsCategoria && nivelSelecionado !== "todos") {
                consultaBase.set("level", niveisAPI[nivelSelecionado]);
            } else if (listaCards && nivelFiltroSelecionado) {
                consultaBase.set("level", niveisAPI[nivelFiltroSelecionado]);
            }

            if (tipoSelecionado) {
                const chaveCache = [
                    termo,
                    atributoSelecionado,
                    nivelSelecionado,
                    nivelFiltroSelecionado,
                    tipoSelecionado
                ].join("|");

                if (!cacheResultadosTipo.has(chaveCache)) {
                    const primeiraConsulta = new URLSearchParams(
                        consultaBase
                    );

                    primeiraConsulta.set("page", 0);

                    const primeiraResposta = await fetch(
                        `https://digi-api.com/api/v1/digimon?${primeiraConsulta}`
                    );

                    if (!primeiraResposta.ok) {
                        throw new Error("Erro ao consultar a API.");
                    }

                    const primeiraPagina = await primeiraResposta.json();

                    let todosResultados = [
                        ...(primeiraPagina.content || [])
                    ];

                    const total = primeiraPagina.pageable?.totalPages || 1;

                    // Busca as outras páginas.
                    for (let inicio = 1; inicio < total; inicio += 4) {
                        const paginas = [];

                        for (
                            let paginaBusca = inicio;
                            paginaBusca < Math.min(inicio + 4, total);
                            paginaBusca++
                        ) {
                            const consulta = new URLSearchParams(
                                consultaBase
                            );

                            consulta.set("page", paginaBusca);

                            paginas.push(
                                fetch(
                                    `https://digi-api.com/api/v1/digimon?${consulta}`
                                ).then(resposta => {
                                    if (!resposta.ok) {
                                        throw new Error(
                                            "Erro ao carregar uma página."
                                        );
                                    }

                                    return resposta.json();
                                })
                            );
                        }

                        const resultadosPaginas = await Promise.all(paginas);

                        resultadosPaginas.forEach(dados => {
                            todosResultados.push(...(dados.content || []));
                        });
                    }

                    // Busca detalhes com até 20 requisições simultâneas.
                    const digimonsComDetalhes = await carregarDetalhesEmLotes(
                        todosResultados,
                        20
                    );

                    // Aplica os filtros de tipo e atributo.
                    const filtrados = digimonsComDetalhes.filter(digimon => {
                        const possuiTipo = digimon.detalhes?.types?.some(item =>
                            item.type?.trim().toLowerCase() ===
                            tipoSelecionado.trim().toLowerCase()
                        );

                        const possuiAtributo = !atributoSelecionado ||
                            digimon.detalhes?.attributes?.some(item =>
                                item.attribute?.trim().toLowerCase() ===
                                atributoSelecionado.trim().toLowerCase()
                            );

                        return possuiTipo && possuiAtributo;
                    });

                    cacheResultadosTipo.set(chaveCache, filtrados);
                }

                resultados = cacheResultadosTipo.get(chaveCache);

                totalPaginas = Math.max(
                    1,
                    Math.ceil(resultados.length / 20)
                );

                resultados = resultados.slice(
                    paginaAtual * 20,
                    paginaAtual * 20 + 20
                );

            } else {
                const consulta = new URLSearchParams(consultaBase);
                consulta.set("page", paginaAtual);

                const resposta = await fetch(
                    `https://digi-api.com/api/v1/digimon?${consulta}`
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao consultar a API.");
                }

                const dados = await resposta.json();

                totalPaginas = dados.pageable?.totalPages || 1;

                resultados = await carregarDetalhesEmLotes(
                    dados.content || [],
                    20
                );

                if (atributoSelecionado) {
                    resultados = resultados.filter(digimon =>
                        digimon.detalhes?.attributes?.some(item =>
                            item.attribute?.trim().toLowerCase() ===
                            atributoSelecionado.trim().toLowerCase()
                        )
                    );
                }
            }
        }

        atualizarOpcoesFiltros(resultados);
        renderizarCards(resultados);
        renderizarPaginacao(pesquisaPorId);

    } catch (erro) {
        console.error("Erro ao carregar os Digimons:", erro);

        listaAtual.innerHTML = "";

        const mensagemErro = document.createElement("p");
        mensagemErro.textContent = "Não foi possível carregar os Digimons.";

        const botaoTentarNovamente = document.createElement("button");
        botaoTentarNovamente.type = "button";
        botaoTentarNovamente.textContent = "Tentar novamente";

        botaoTentarNovamente.addEventListener("click", function () {
            pesquisarDigimons(paginaAtual);
        });

        listaAtual.append(mensagemErro, botaoTentarNovamente);

        if (controlesPaginacao) {
            controlesPaginacao.innerHTML = "";
        }
    }
}

function atualizarOpcoesFiltros(resultados) {
    if (!controlesOrdenacao) return;

    const seletorAtributo = controlesOrdenacao.querySelector(
        "#filtrar-atributo"
    );

    const seletorTipo = controlesOrdenacao.querySelector(
        "#filtrar-tipo"
    );

    const atributos = new Set();
    const tipos = new Set();

    resultados.forEach(digimon => {
        digimon.detalhes?.attributes?.forEach(item => {
            if (item.attribute) {
                atributos.add(item.attribute);
            }
        });

        digimon.detalhes?.types?.forEach(item => {
            if (item.type) {
                tipos.add(item.type);
            }
        });
    });

    seletorAtributo.replaceChildren(
        new Option("Todos", "")
    );

    seletorTipo.replaceChildren(
        new Option("Todos", "")
    );

    [...atributos].sort().forEach(atributo => {
        seletorAtributo.add(
            new Option(atributo, atributo)
        );
    });

    [...tipos].sort().forEach(tipo => {
        seletorTipo.add(
            new Option(tipo, tipo)
        );
    });

    seletorAtributo.value = atributoSelecionado;
    seletorTipo.value = tipoSelecionado;
}

function renderizarCards(resultados) {
    listaAtual.replaceChildren();

    resultadosAtuais = [...resultados];

    let resultadosOrdenados = [...resultadosAtuais];

    // Ordenação por nome.
    if (ordenacaoAtual === "nome") {
        resultadosOrdenados.sort((a, b) =>
            a.name.localeCompare(b.name, "pt-BR", {
                sensitivity: "base",
                numeric: true
            })
        );
    }

    // Ordenação por ID.
    if (ordenacaoAtual === "id") {
        resultadosOrdenados.sort((a, b) =>
            Number(a.id) - Number(b.id)
        );
    }

    // Ordenação por nível.
    if (ordenacaoAtual === "nivel") {
        const ordemNiveis = [
            "Fresh",
            "In Training",
            "Training",
            "Child",
            "Rookie",
            "Adult",
            "Champion",
            "Perfect",
            "Ultimate",
            "Mega",
            "Super Ultimate"
        ];

        resultadosOrdenados.sort((a, b) => {
            const nivelA = a.detalhes?.levels?.[0]?.level || "";
            const nivelB = b.detalhes?.levels?.[0]?.level || "";

            const posicaoA = ordemNiveis.indexOf(nivelA);
            const posicaoB = ordemNiveis.indexOf(nivelB);

            return (posicaoA === -1 ? 999 : posicaoA) -
                (posicaoB === -1 ? 999 : posicaoB);
        });
    }

    // Ordenação por data de lançamento.
    if (ordenacaoAtual === "lancamento") {
        resultadosOrdenados.sort((a, b) => {
            const dataA = a.detalhes?.releaseDate
                ? new Date(a.detalhes.releaseDate).getTime()
                : 0;

            const dataB = b.detalhes?.releaseDate
                ? new Date(b.detalhes.releaseDate).getTime()
                : 0;

            return dataA - dataB;
        });
    }

    if (resultadosOrdenados.length === 0) {
        const mensagem = document.createElement("p");

        mensagem.textContent = tipoSelecionado
            ? "Nenhum Digimon encontrado com esse tipo nesta página."
            : "Nenhum Digimon encontrado.";

        listaAtual.appendChild(mensagem);
        return;
    }

    resultadosOrdenados.forEach(digimon => {
        const card = document.createElement("a");
        card.classList.add("card-digimon");
        card.href = `detalhes.html?id=${digimon.id}`;

        const id = document.createElement("p");
        id.classList.add("id-digimon");
        id.textContent = `#${String(digimon.id).padStart(3, "0")}`;

        const imagem = document.createElement("img");
        imagem.src = digimon.image || digimon.images?.[0]?.href || "";
        imagem.alt = digimon.name || "Digimon";
        imagem.loading = "lazy";

        const nome = document.createElement(
            listaDigimonsCategoria ? "h2" : "h3"
        );

        nome.classList.add("nome-digimon");
        nome.textContent = digimon.name;

        if (listaCards) {
            const favorito = document.createElement("span");
                    
            favorito.classList.add("material-symbols-outlined", "botao-favorito");
            favorito.textContent = verificarFavorito(digimon.id)
                ? "favorite"
                : "favorite_border";
                    
            favorito.setAttribute("role", "button");
            favorito.setAttribute("tabindex", "0");
                    
            favorito.setAttribute(
                "aria-label",
                verificarFavorito(digimon.id)
                    ? "Remover dos favoritos"
                    : "Adicionar aos favoritos"
            );
            
            if (verificarFavorito(digimon.id)) {
                favorito.classList.add("favoritado");
            }
            
            function clicarFavorito(evento) {
                evento.preventDefault();
                evento.stopPropagation();
            
                const adicionado = alternarFavorito(digimon);
            
                favorito.textContent = adicionado
                    ? "favorite"
                    : "favorite_border";
            
                favorito.classList.toggle("favoritado", adicionado);
            
                favorito.setAttribute(
                    "aria-label",
                    adicionado
                        ? "Remover dos favoritos"
                        : "Adicionar aos favoritos"
                );
            }
            
            favorito.addEventListener("click", clicarFavorito);
            
            favorito.addEventListener("keydown", evento => {
                if (evento.key === "Enter" || evento.key === " ") {
                    clicarFavorito(evento);
                }
            });

            const atributo = document.createElement("div");
            atributo.classList.add("atributo");

            atributo.textContent =
                digimon.detalhes?.attributes?.[0]?.attribute ||
                "Não informado";

            card.append(id, favorito, imagem, nome, atributo);
        } else {
            card.append(id, imagem, nome);
        }

        listaAtual.appendChild(card);
    });
}

function renderizarPaginacao(pesquisaPorId = false) {
    if (!controlesPaginacao) return;

    controlesPaginacao.replaceChildren();

    if (pesquisaPorId || totalPaginas <= 1) {
        return;
    }

    const anterior = document.createElement("button");
    anterior.textContent = "Anterior";
    anterior.disabled = paginaAtual <= 0;

    anterior.addEventListener("click", () => {
        pesquisarDigimons(paginaAtual - 1);
    });

    const indicador = document.createElement("span");
    indicador.textContent = `Página ${paginaAtual + 1} de ${totalPaginas}`;

    const proxima = document.createElement("button");
    proxima.textContent = "Próxima";
    proxima.disabled = paginaAtual >= totalPaginas - 1;

    proxima.addEventListener("click", () => {
        pesquisarDigimons(paginaAtual + 1);
    });

    controlesPaginacao.append(anterior, indicador, proxima);
}

function iniciarBusca() {
    if (!campoBusca) return;

    termoAtual = campoBusca.value.trim();
    pesquisarDigimons(0);
}

botaoBusca?.addEventListener("click", iniciarBusca);

campoBusca?.addEventListener("keydown", evento => {
    if (evento.key === "Enter") {
        iniciarBusca();
    }
});

if (listaAtual) {
    pesquisarDigimons();
}
