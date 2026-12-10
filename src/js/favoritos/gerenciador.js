const CHAVE_FAVORITOS = "digimonsFavoritos";

export function obterFavoritos() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS)) || [];
    } catch {
        return [];
    }
}

export function verificarFavorito(id) {
    return obterFavoritos().some(digimon => digimon.id === Number(id));
}

export function alternarFavorito(digimon) {
    const favoritos = obterFavoritos();

    const existe = favoritos.some(
        item => item.id === Number(digimon.id)
    );

    let atualizados;

    if (existe) {
        atualizados = favoritos.filter(
            item => item.id !== Number(digimon.id)
        );
    } else {
        atualizados = [
            ...favoritos,
            {
                id: Number(digimon.id),
                name: digimon.name,
                image: digimon.image || digimon.images?.[0]?.href || "",
                attribute: digimon.detalhes?.attributes?.[0]?.attribute || "Não informado"
            }
        ];
    }

    localStorage.setItem(
        CHAVE_FAVORITOS,
        JSON.stringify(atualizados)
    );

    return !existe;
}
