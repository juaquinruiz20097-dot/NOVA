
const NOVA_CEREBRO = {
    version: "1.0.0",
    nombre: "NOVA",

    analizarMensaje(mensaje) {
        const texto = mensaje.toLowerCase().trim();

        return {
            original: mensaje,
            palabras: texto.split(/\s+/).filter(Boolean),
            longitud: texto.length,
            pregunta: texto.includes("?"),
            fecha: new Date().toISOString()
        };
    },

    buscarContexto(mensaje) {
        const analisis = this.analizarMensaje(mensaje);
        const palabras = analisis.palabras.filter(
            palabra => palabra.length > 3
        );

        const recuerdos = obtenerRecuerdos();
        const conocimientos = obtenerConocimientos();

        const recuerdosRelacionados = recuerdos.filter(item =>
            palabras.some(palabra =>
                item.recuerdo.toLowerCase().includes(palabra)
            )
        );

        const conocimientosRelacionados = conocimientos.filter(item =>
            palabras.some(palabra =>
                item.tema.toLowerCase().includes(palabra) ||
                item.conocimiento.toLowerCase().includes(palabra)
            )
        );

        return {
            analisis,
            recuerdos: recuerdosRelacionados,
            conocimientos: conocimientosRelacionados
        };
    },

    obtenerIdentidad() {
        return obtenerPersonalidad();
    },

    construirContexto(mensaje) {
        const contexto = this.buscarContexto(mensaje);
        const personalidad = this.obtenerIdentidad();

        return {
            nombre: this.nombre,
            mensaje: mensaje,
            personalidad: personalidad,
            recuerdos: contexto.recuerdos,
            conocimientos: contexto.conocimientos,
            analisis: contexto.analisis
        };
    }
};

// Consultar el estado del cerebro
function consultarCerebro() {
    return {
        nombre: NOVA_CEREBRO.nombre,
        version: NOVA_CEREBRO.version,
        estado: "preparado",
        funciones: [
            "Análisis de mensajes",
            "Búsqueda de recuerdos",
            "Consulta de conocimientos",
            "Consulta de personalidad",
            "Construcción de contexto"
        ]
    };
}
