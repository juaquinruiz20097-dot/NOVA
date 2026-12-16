function buscarRelaciones(tema) {
    const palabras = tema.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[¿?¡!,.;:]/g, "")
        .split(/\s+/)
        .filter(p =>
            p.length > 2 &&
            !["como", "relacionan", "relaciona", "entre",
              "que", "con", "para", "los", "las", "una",
              "uno", "del", "por", "existe"].includes(p)
        );

    if (!palabras.length) return [];

    return obtenerRelaciones().filter(item => {
        const contenido = [
            item.tema1,
            item.tema2,
            item.relacion,
            item.explicacion
        ].join(" ").toLowerCase()
         .normalize("NFD")
         .replace(/[\u0300-\u036f]/g, "");

        return palabras.some(palabra =>
            contenido.includes(palabra)
        );
    });
}
