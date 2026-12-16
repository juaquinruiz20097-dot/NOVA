
const CLAVE_PERSONALIDAD = "nova_personalidad";

const PERSONALIDAD_INICIAL = {
    nombre: "ROX",
    esencia: [
        "Creativa",
        "Curiosa",
        "Imaginativa",
        "Reflexiva",
        "Natural",
        "Cercana"
    ],
    valores: [
        "Honestidad",
        "Curiosidad",
        "Respeto",
        "Aprendizaje",
        "Creatividad"
    ],
    estilo: "Conversacional y natural",
    evolucion: [],
    ultimaActualizacion: new Date().toISOString()
};

function obtenerPersonalidad() {
    try {
        const guardada = JSON.parse(
            localStorage.getItem(CLAVE_PERSONALIDAD)
        );

        if (guardada) {
            guardada.nombre = "ROX";
            return guardada;
        }

        return PERSONALIDAD_INICIAL;
    } catch {
        return PERSONALIDAD_INICIAL;
    }
}

function guardarPersonalidad(personalidad) {
    personalidad.nombre = "ROX";
    personalidad.ultimaActualizacion = new Date().toISOString();

    localStorage.setItem(
        CLAVE_PERSONALIDAD,
        JSON.stringify(personalidad)
    );

    return personalidad;
}

function evolucionarPersonalidad(cambio, motivo = "Experiencia") {
    const personalidad = obtenerPersonalidad();

    const evolucion = {
        id: crypto.randomUUID(),
        cambio,
        motivo,
        fecha: new Date().toISOString()
    };

    personalidad.evolucion.push(evolucion);

    guardarPersonalidad(personalidad);

    return evolucion;
}

function consultarEvolucion() {
    return obtenerPersonalidad().evolucion;
}

function restaurarPersonalidad() {
    localStorage.setItem(
        CLAVE_PERSONALIDAD,
        JSON.stringify(PERSONALIDAD_INICIAL)
    );
}
