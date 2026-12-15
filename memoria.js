
const CLAVE_MEMORIA = "nova_memoria_episodica";

function obtenerRecuerdos() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_MEMORIA)) || [];
    } catch {
        return [];
    }
}

function guardarRecuerdo(recuerdo, categoria = "Conversación") {
    const recuerdos = obtenerRecuerdos();

    const nuevoRecuerdo = {
        id: crypto.randomUUID(),
        fecha: new Date().toISOString(),
        recuerdo,
        categoria
    };

    recuerdos.push(nuevoRecuerdo);

    localStorage.setItem(
        CLAVE_MEMORIA,
        JSON.stringify(recuerdos)
    );

    return nuevoRecuerdo;
}

function buscarRecuerdos(texto) {
    const consulta = texto.toLowerCase();

    return obtenerRecuerdos().filter(item =>
        item.recuerdo.toLowerCase().includes(consulta)
    );
}

function eliminarRecuerdo(id) {
    const recuerdos = obtenerRecuerdos()
        .filter(item => item.id !== id);

    localStorage.setItem(
        CLAVE_MEMORIA,
        JSON.stringify(recuerdos)
    );
}

function borrarTodaLaMemoria() {
    localStorage.removeItem(CLAVE_MEMORIA);
}
