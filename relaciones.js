
const CLAVE_RELACIONES = "nova_relaciones";

function obtenerRelaciones() {
    try {
        return JSON.parse(
            localStorage.getItem(CLAVE_RELACIONES)
        ) || [];
    } catch {
        return [];
    }
}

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

function buscarRelaciones(tema) {
    const consulta = tema.toLowerCase().trim();

    return obtenerRelaciones().filter(item =>
        item.tema1.toLowerCase().includes(consulta) ||
        item.tema2.toLowerCase().includes(consulta) ||
        item.relacion.toLowerCase().includes(consulta) ||
        item.explicacion.toLowerCase().includes(consulta)
    );
}

function eliminarRelacion(id) {
    const relaciones = obtenerRelaciones().filter(
        item => item.id !== id
    );

    localStorage.setItem(
        CLAVE_RELACIONES,
        JSON.stringify(relaciones)
    );
}

function consultarEstadisticasRelaciones() {
    const relaciones = obtenerRelaciones();

    return {
        total: relaciones.length,
        estado: "activo"
    };
}
