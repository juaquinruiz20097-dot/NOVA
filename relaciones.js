
const CLAVE_RELACIONES = "nova_relaciones";

// OBTENER RELACIONES
function obtenerRelaciones() {
    try {
        return JSON.parse(
            localStorage.getItem(CLAVE_RELACIONES)
        ) || [];
    } catch {
        return [];
    }
}

// CREAR RELACIÓN
function crearRelacion(tema1, tema2, relacion, explicacion = "") {
    if (!tema1 || !tema2 || !relacion) {
        throw new Error("Debes completar los dos temas y su relación.");
    }

    const relaciones = obtenerRelaciones();

    const nueva = {
        id: crypto.randomUUID(),
        tema1: tema1.trim(),
        tema2: tema2.trim(),
        relacion: relacion.trim(),
        explicacion: explicacion.trim(),
        fecha: new Date().toISOString()
    };

    relaciones.push(nueva);

    localStorage.setItem(
        CLAVE_RELACIONES,
        JSON.stringify(relaciones)
    );

    return nueva;
}

// BUSCAR RELACIONES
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

// ELIMINAR RELACIÓN
function eliminarRelacion(id) {
    const relaciones = obtenerRelaciones().filter(
        item => item.id !== id
    );

    localStorage.setItem(
        CLAVE_RELACIONES,
        JSON.stringify(relaciones)
    );
}

// ESTADÍSTICAS
function consultarEstadisticasRelaciones() {
    const relaciones = obtenerRelaciones();

    return {
        total: relaciones.length,
        estado: "activo"
    };
}
