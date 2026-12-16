
const CLAVE_APRENDIZAJE = "nova_historial_aprendizaje";

function obtenerHistorialAprendizaje() {
    try {
        return JSON.parse(
            localStorage.getItem(CLAVE_APRENDIZAJE)
        ) || [];
    } catch {
        return [];
    }
}

function aprender(tema, informacion, fuente = "Usuario") {
    if (!tema || !informacion) {
        throw new Error("Debes indicar un tema y su información.");
    }

    const conocimientos = obtenerConocimientos();

    const temaNormalizado = tema.trim().toLowerCase();

    const existente = conocimientos.find(
        item => item.tema.trim().toLowerCase() === temaNormalizado
    );

    let resultado;

    if (existente) {
        resultado = editarConocimiento(existente.id, {
            tema: tema.trim(),
            conocimiento: informacion.trim()
        });
    } else {
        resultado = guardarConocimiento(
            tema.trim(),
            informacion.trim(),
            fuente
        );
    }

    const historial = obtenerHistorialAprendizaje();

    historial.push({
        id: crypto.randomUUID(),
        tema: tema.trim(),
        informacion: informacion.trim(),
        fuente,
        accion: existente ? "actualizacion" : "nuevo_conocimiento",
        fecha: new Date().toISOString()
    });

    localStorage.setItem(
        CLAVE_APRENDIZAJE,
        JSON.stringify(historial)
    );

    return resultado;
}

function consultarAprendizaje(tema) {
    return buscarConocimientos(tema);
}

function consultarHistorialAprendizaje() {
    return obtenerHistorialAprendizaje();
}

function consultarEstadoAprendizaje() {
    const conocimientos = obtenerConocimientos();
    const historial = obtenerHistorialAprendizaje();

    return {
        conocimientosGuardados: conocimientos.length,
        aprendizajesRegistrados: historial.length,
        ultimoAprendizaje: historial.length
            ? historial[historial.length - 1].fecha
            : null,
        estado: "activo"
    };
}
