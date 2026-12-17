
const ROX_CEREBRO = {
    version: "5.1.0",
    nombre: "ROX",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    },

    analizarMensaje(mensaje) {
        const texto = this.normalizar(mensaje);

        const palabras = texto
            .replace(/[¿?¡!,.;:]/g, "")
            .split(/\s+/)
            .filter(Boolean);

        const palabrasClave = palabras.filter(
            palabra =>
                palabra.length > 3 &&
                ![
                    "para", "como", "cuando",
                    "donde", "porque", "desde",
                    "entre", "sobre", "esta",
                    "este", "esto", "tiene",
                    "puede", "pueden", "funciona"
                ].includes(palabra)
        );

        let intencion = "conversacion";
        let tipoPregunta = "ninguna";

        if (/^(hola|buenas|hey|buenos dias|buenas tardes|buenas noches)\b/.test(texto)) {
            intencion = "saludo";

        } else if (
            texto.includes("?") ||
            /\b(quien|que|como|cuando|donde|por que|cuanto|funciona|es|son|puede|tiene)\b/.test(texto)
        ) {
            intencion = "pregunta";

        } else if (/\b(ayuda|ayudame|necesito|puedes|podrias)\b/.test(texto)) {
            intencion = "solicitud";

        } else if (/\b(recuerdas|recuerdo|memoria|antes)\b/.test(texto)) {
            intencion = "memoria";

        } else if (/\b(conocimiento|aprende|estudiar|explicame)\b/.test(texto)) {
            intencion = "aprendizaje";
        }

        if (/\b(quien)\b/.test(texto)) {
            tipoPregunta = "persona";

        } else if (/\b(que|cual)\b/.test(texto)) {
            tipoPregunta = "definicion";

        } else if (/\b(como)\b/.test(texto)) {
            tipoPregunta = "procedimiento";

        } else if (/\b(cuando)\b/.test(texto)) {
            tipoPregunta = "tiempo";

        } else if (/\b(donde)\b/.test(texto)) {
            tipoPregunta = "lugar";

        } else if (/\b(por que)\b/.test(texto)) {
            tipoPregunta = "causa";

        } else if (/\b(cuanto)\b/.test(texto)) {
            tipoPregunta = "cantidad";

        } else if (
            /\b(funciona|es|son|puede|tiene|utiliza|usa|necesita)\b/.test(texto)
        ) {
            tipoPregunta = "confirmacion";
        }

        const negacion =
            /\b(no|nunca|sin|tampoco|jamas)\b/.test(texto);

        return {
            original: mensaje,
            texto,
            palabras,
            palabrasClave,
            longitud: texto.length,
            pregunta: texto.includes("?"),
            intencion,
            tipoPregunta,
            negacion,
            fecha: new Date().toISOString()
        };
    },

    identificarTema(analisis) {
        const palabras = analisis.palabrasClave || [];

        if (palabras.length === 0) {
            return "tema_no_identificado";
        }

        return palabras.slice(0, 5).join(" ");
    },

    identificarConceptosSecundarios(analisis) {
        const palabras = analisis.palabrasClave || [];

        return palabras.slice(1, 5);
    },

    calcularRelevancia(contenido, palabrasClave) {
        const texto = this.normalizar(contenido);

        let puntuacion = 0;

        palabrasClave.forEach(palabra => {
            if (texto.includes(palabra)) {
                puntuacion += palabra.length >= 7 ? 2 : 1;
            }
        });

        return puntuacion;
    },

    seleccionarRelevantes(elementos, palabrasClave, obtenerTexto, limite = 5) {
        return elementos
            .map(item => ({
                item,
                puntuacion: this.calcularRelevancia(
                    obtenerTexto(item),
                    palabrasClave
                )
            }))
            .filter(resultado => resultado.puntuacion > 0)
            .sort((a, b) => b.puntuacion - a.puntuacion)
            .slice(0, limite)
            .map(resultado => ({
                ...resultado.item,
                relevancia: resultado.puntuacion
            }));
    },

    buscarContexto(mensaje) {
        const analisis = this.analizarMensaje(mensaje);

        const palabras = analisis.palabrasClave;

        const recuerdos = obtenerRecuerdos();
        const conocimientos = obtenerConocimientos();

        // SELECCIONAR LOS 5 RECUERDOS MÁS RELEVANTES
        const recuerdosRelacionados = this.seleccionarRelevantes(
            recuerdos,
            palabras,
            item => item.recuerdo || "",
            5
        );

        // SELECCIONAR LOS 5 CONOCIMIENTOS MÁS RELEVANTES
        const conocimientosRelacionados = this.seleccionarRelevantes(
            conocimientos,
            palabras,
            item =>
                (item.tema || "") + " " +
                (item.conocimiento || ""),
            5
        );

        // BUSCAR RELACIONES
        const todasLasRelaciones = buscarRelaciones(mensaje) || [];

        const relacionesRelacionadas = this.seleccionarRelevantes(
            todasLasRelaciones,
            palabras,
            item =>
                (item.tema1 || "") + " " +
                (item.tema2 || "") + " " +
                (item.relacion || "") + " " +
                (item.explicacion || ""),
            5
        );

        return {
            analisis,
            tema: this.identificarTema(analisis),
            conceptosSecundarios:
                this.identificarConceptosSecundarios(analisis),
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

            tema: contexto.tema,
            conceptosSecundarios: contexto.conceptosSecundarios,

            tipoPregunta: contexto.analisis.tipoPregunta,
            negacion: contexto.analisis.negacion,
            palabrasClave: contexto.analisis.palabrasClave,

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
            "Identificación del tema principal",
            "Identificación de conceptos secundarios",
            "Clasificación de preguntas",
            "Detección de negaciones",
            "Extracción de palabras clave",
            "Puntuación de relevancia",
            "Selección de recuerdos relevantes",
            "Selección de conocimientos relevantes",
            "Selección de relaciones relevantes",
            "Consulta de personalidad",
            "Construcción de contexto"
        ]
    };
}
