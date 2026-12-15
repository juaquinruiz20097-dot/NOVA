
const CLAVE_CONOCIMIENTOS = "nova_base_conocimientos";

function obtenerConocimientos() {
    try {
        return JSON.parse(
            localStorage.getItem(CLAVE_CONOCIMIENTOS)
        ) || [];
    } catch {
        return [];
    }
}

function guardarConocimiento(tema, conocimiento, fuente = "Usuario") {
    const conocimientos = obtenerConocimientos();

    const nuevo = {
        id: crypto.randomUUID(),
        tema,
        conocimiento,
        fuente,
        fecha: new Date().toISOString()
    };

    conocimientos.push(nuevo);

    localStorage.setItem(
        CLAVE_CONOCIMIENTOS,
        JSON.stringify(conocimientos)
    );

    return nuevo;
}

function buscarConocimientos(texto) {
    const consulta = texto.toLowerCase();

    return obtenerConocimientos().filter(item =>
        item.tema.toLowerCase().includes(consulta) ||
        item.conocimiento.toLowerCase().includes(consulta)
    );
}

function eliminarConocimiento(id) {
    const conocimientos = obtenerConocimientos()
        .filter(item => item.id !== id);

    localStorage.setItem(
        CLAVE_CONOCIMIENTOS,
        JSON.stringify(conocimientos)
    );
}

function borrarTodosLosConocimientos() {
    localStorage.removeItem(CLAVE_CONOCIMIENTOS);
}
