//dados dos digimons
const digimons = [
  {
    nome: "Agumon",
    id: "#001",
    imagem: "./assets/images/agumon.png",
    nivel: "Rookie",
    tipo: "Reptile",
    areas: "Nature Spirits",
    descricao: "Um Digimon com um grande coração e muito leal ao seu treinador",
    habilidades: [
      ["Pepper Breath", "Dispara uma rajada de fogo pela boca."],
      ["Spitfire Blast", "Lança um poderoso ataque de fogo contra o inimigo."],
    ],
  },
  {
    nome: "Gabumon",
    id: "#002",
    imagem: "./assets/images/gabumon.png",
    nivel: "Rookie",
    tipo: "Reptile",
    areas: "Nature Spirits",
    descricao:
      "Um Digimon tímido que usa uma pele para esconder sua verdadeira aparência.",
    habilidades: [
      ["Blue Blaster", "Dispara uma rajada de ar congelante."],
      ["Petit Fire", "Lança uma pequena bola de fogo."],
    ],
  },
  {
    nome: "Patamon",
    id: "#003",
    imagem: "./assets/images/patamon.png",
    nivel: "Rookie",
    tipo: "Mammal",
    areas: "Wind Guardians",
    descricao: "Um Digimon pequeno e amigável que possui grandes asas.",
    habilidades: [
      ["Boom Bubble", "Dispara uma bolha de ar contra o inimigo."],
      ["Air Shot", "Lança uma poderosa rajada de ar."],
    ],
  },
];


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

const parametroId = new URLSearchParams(window.location.search).get("id");

if (parametroId){
  const digimonLocal = digimons.find(
    digimon => digimon.id === "#" + parametroId
  )

  if (digimonLocal){
    buscarDigimonAPI(digimonLocal.nome)
  } else{
    buscarDigimonAPI(parametroId)
  }
}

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

            resultados = [await resposta.json()];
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
                const niveisAPI = {
                    rookie: "Child",
                    champion: "Adult",
                    ultimate: "Perfect",
                    mega: "Ultimate"
                };

                consultaBase.set("level", niveisAPI[nivelSelecionado]);
            }

            if (tipoSelecionado) {
                const chaveCache = [
                    termo,
                    atributoSelecionado,
                    nivelSelecionado,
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

                    // Mantém somente os Digimons que atendem aos dois filtros.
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
        console.error("Erro ao pesquisar Digimons:", erro);

        listaAtual.replaceChildren();

        const mensagem = document.createElement("p");
        mensagem.textContent =
            "Não foi possível carregar os Digimons. Tente novamente.";

        listaAtual.appendChild(mensagem);

        if (controlesPaginacao) {
            controlesPaginacao.replaceChildren();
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
            favorito.classList.add("material-symbols-outlined");
            favorito.textContent = "favorite";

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

campoBusca?.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        iniciarBusca();
    }
});


if (listaAtual) {
    pesquisarDigimons();
}

async function buscarDigimonAPI(id) {
    const carregamento = document.querySelector("#estado-carregamento");
    const mensagemErro = document.querySelector("#mensagem-erro");

    if(carregamento) carregamento.hidden = false;
    if(mensagemErro) mensagemErro.hidden = true;

    try {
        const resposta = await fetch(
            `https://digi-api.com/api/v1/digimon/${encodeURIComponent(id)}`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API");
        }

        const d = await resposta.json();

        document.querySelector(".imagem-digimon img").src =
            d.images?.[0]?.href || "";

        document.querySelector(".imagem-digimon img").alt = d.name || "";

        document.querySelector(".informacoes-digimon h2").textContent = d.name;

        document.querySelector(".informacoes-digimon .id-digimon").textContent =
            `ID: #${String(d.id).padStart(3, "0")}`;

        document.querySelector(".informacoes-digimon .nivel-digimon").textContent =
            "Nível: " + (d.levels?.map(x => x.level).filter(Boolean).join(", ") || "Não informado");

        document.querySelector(".informacoes-digimon .tipo-digimon").textContent =
            "Tipo: " + (d.types?.map(x => x.type).filter(Boolean).join(", ") || "Não informado");

        document.querySelector(".informacoes-digimon .areas-digimon").textContent =
            "Áreas: " + (d.fields?.map(x => x.field).filter(Boolean).join(", ") || "Não informado");

        document.querySelector(".descricao-digimon p").textContent =
            d.descriptions?.find(x => x.language === "en_us")?.description ||
            d.descriptions?.[0]?.description || "Descrição indisponível.";

        const habilidades = document.querySelectorAll(".habilidades-digimon .habilidade");

        habilidades.forEach((el, i) => {
            const h = d.skills?.[i];
            el.hidden = !h;

            if (h) {
                el.querySelector("h3").textContent = h.skill || "Habilidade";
                el.querySelector("p").textContent =
                    h.description || "Descrição indisponível.";
            }
        });

    } catch (erro) {
        console.error(erro);

        if (mensagemErro){
          mensagemErro.textContent = "Erro ao carregar o Digimon. Tente novamente.";
          mensagemErro.hidden = false;
        }

    } finally {
        if(carregamento) carregamento.hidden = true;
    }
}

const cardsSurpresa = document.querySelector("#cards-surpresa");
const botaoSortear = document.querySelector("#sortear-novamente");
const estadoCarregamento = document.querySelector("#estado-carregamento");
const mensagemErro = document.querySelector("#mensagem-erro");

async function sortearDigimons() {
    if (!cardsSurpresa) return;

    const quantidadePorPagina = 20;
    const quantidadeSorteio = 12;

    cardsSurpresa.replaceChildren();

    mensagemErro.hidden = true;
    estadoCarregamento.hidden = false;

    botaoSortear.disabled = true;

    try {
        const respostaInicial = await fetch(
            "https://digi-api.com/api/v1/digimon?page=0&pageSize=1"
        );

        if (!respostaInicial.ok) {
            throw new Error("Não foi possível consultar a API.");
        }

        const dadosIniciais = await respostaInicial.json();
        const totalDigimons = dadosIniciais.pageable?.totalElements;

        if (!totalDigimons) {
            throw new Error("Não foram encontrados Digimons.");
        }

        const indicesSorteados = new Set();

        while (indicesSorteados.size < Math.min(quantidadeSorteio, totalDigimons)) {
            const indice = Math.floor(Math.random() * totalDigimons);
            indicesSorteados.add(indice);
        }

        const indices = Array.from(indicesSorteados);

        const paginasNecessarias = [
            ...new Set(
                indices.map(indice =>
                    Math.floor(indice / quantidadePorPagina)
                )
            )
        ];

        const resultadosPaginas = await Promise.all(
            paginasNecessarias.map(async (pagina) => {
                const resposta = await fetch(
                    `https://digi-api.com/api/v1/digimon?page=${pagina}&pageSize=${quantidadePorPagina}`
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar os Digimons.");
                }

                return {
                    pagina,
                    dados: await resposta.json()
                };
            })
        );

        const paginas = new Map();

        resultadosPaginas.forEach(resultado => {
            paginas.set(resultado.pagina, resultado.dados.content);
        });

        const digimonsSorteados = indices.map(indice => {
            const pagina = Math.floor(indice / quantidadePorPagina);
            const posicao = indice % quantidadePorPagina;

            return paginas.get(pagina)?.[posicao];
        });

        if (digimonsSorteados.some(digimon => !digimon)) {
            throw new Error("Não foi possível completar o sorteio.");
        }

        digimonsSorteados.forEach(digimon => {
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

            const nome = document.createElement("h3");
            nome.classList.add("nome-digimon");
            nome.textContent = digimon.name;

            card.append(id, imagem, nome);
            cardsSurpresa.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro ao sortear Digimons:", erro);

        mensagemErro.textContent =
            "Não foi possível sortear os Digimons. Tente novamente.";

        mensagemErro.hidden = false;

    } finally {
        estadoCarregamento.hidden = true;
        botaoSortear.disabled = false;
    }
}

botaoSortear?.addEventListener("click", sortearDigimons);

if (cardsSurpresa) {
    sortearDigimons();
}