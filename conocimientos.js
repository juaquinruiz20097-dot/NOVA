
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

function guardarConocimiento(
    tema,
    conocimiento,
    fuente = "Usuario"
) {
    if (!tema || !conocimiento) {
        throw new Error("El tema y el conocimiento son obligatorios.");
    }

    const conocimientos = obtenerConocimientos();

    const nuevo = {
        id: crypto.randomUUID(),
        tema: tema.trim(),
        conocimiento: conocimiento.trim(),
        fuente,
        fecha: new Date().toISOString(),
        vecesConsultado: 0
    };

    conocimientos.push(nuevo);

    localStorage.setItem(
        CLAVE_CONOCIMIENTOS,
        JSON.stringify(conocimientos)
    );

    return nuevo;
}

function buscarConocimientos(texto) {
    const consulta = texto.toLowerCase().trim();

    return obtenerConocimientos().filter(item =>
        item.tema.toLowerCase().includes(consulta) ||
        item.conocimiento.toLowerCase().includes(consulta)
    );
}

function consultarConocimiento(id) {
    const conocimientos = obtenerConocimientos();

    const conocimiento = conocimientos.find(
        item => item.id === id
    );

    if (!conocimiento) return null;

    conocimiento.vecesConsultado =
        (conocimiento.vecesConsultado || 0) + 1;

    localStorage.setItem(
        CLAVE_CONOCIMIENTOS,
        JSON.stringify(conocimientos)
    );

    return conocimiento;
}

function editarConocimiento(id, nuevosDatos) {
    const conocimientos = obtenerConocimientos();

    const indice = conocimientos.findIndex(
        item => item.id === id
    );

    if (indice === -1) return null;

    conocimientos[indice] = {
        ...conocimientos[indice],
        tema: nuevosDatos.tema || conocimientos[indice].tema,
        conocimiento: nuevosDatos.conocimiento || conocimientos[indice].conocimiento,
        fecha: new Date().toISOString()
    };

    localStorage.setItem(
        CLAVE_CONOCIMIENTOS,
        JSON.stringify(conocimientos)
    );

    return conocimientos[indice];
}

function eliminarConocimiento(id) {
    const conocimientos = obtenerConocimientos().filter(
        item => item.id !== id
    );

    localStorage.setItem(
        CLAVE_CONOCIMIENTOS,
        JSON.stringify(conocimientos)
    );
}

function borrarTodosLosConocimientos() {
    localStorage.removeItem(CLAVE_CONOCIMIENTOS);
}

function consultarEstadisticasConocimientos() {
    const conocimientos = obtenerConocimientos();

    return {
        total: conocimientos.length,
        temas: [...new Set(
            conocimientos.map(item => item.tema)
        )],
        consultas: conocimientos.reduce(
            (total, item) => total + (item.vecesConsultado || 0),
            0
        )
    };
}
