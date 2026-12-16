
const ROX_CEREBRO = {
    version: "4.0.0",
    nombre: "ROX",

    analizarMensaje(mensaje) {
        const texto = mensaje.toLowerCase().trim();

        const palabras = texto
            .replace(/[¿?¡!,.;:]/g, "")
            .split(/\s+/)
            .filter(Boolean);

        let intencion = "conversacion";

        if (/^(hola|buenas|hey|buenos dias|buenas tardes|buenas noches)\b/.test(texto)) {
            intencion = "saludo";
        } else if (/\b(quien|que|como|cuando|donde|por que|cuanto)\b/.test(texto)) {
            intencion = "pregunta";
        } else if (/\b(ayuda|ayudame|necesito|puedes|podrias)\b/.test(texto)) {
            intencion = "solicitud";
        } else if (/\b(recuerdas|recuerdo|memoria|antes)\b/.test(texto)) {
            intencion = "memoria";
        } else if (/\b(conocimiento|aprende|estudiar|explicame)\b/.test(texto)) {
            intencion = "aprendizaje";
        }

        return {
            original: mensaje,
            texto,
            palabras,
            longitud: texto.length,
            pregunta: texto.includes("?"),
            intencion,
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

        const recuerdosRelacionados = recuerdos.filter(item => {
            const contenido = item.recuerdo.toLowerCase();

            return palabras.some(palabra =>
                contenido.includes(palabra)
            );
        });

        const conocimientosRelacionados = conocimientos.filter(item => {
            const contenido = (
                item.tema + " " + item.conocimiento
            ).toLowerCase();

            return palabras.some(palabra =>
                contenido.includes(palabra)
            );
        });

        const relacionesRelacionadas = buscarRelaciones(mensaje);

        return {
            analisis,
            recuerdos: recuerdosRelacionados,
            conocimientos: conocimientosRelacionados,
            relaciones: relacionesRelacionadas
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
            version: this.version,
            mensaje,
            intencion: contexto.analisis.intencion,
            personalidad,
            recuerdos: contexto.recuerdos,
            conocimientos: contexto.conocimientos,
            relaciones: contexto.relaciones,
            analisis: contexto.analisis
        };
    }
};

function consultarCerebro() {
    return {
        nombre: ROX_CEREBRO.nombre,
        version: ROX_CEREBRO.version,
        estado: "preparado",
        funciones: [
            "Análisis de mensajes",
            "Reconocimiento de intenciones",
            "Búsqueda de recuerdos",
            "Consulta de conocimientos",
            "Consulta de personalidad",
            "Relación entre conceptos",
            "Construcción de contexto"
        ]
    };
}
