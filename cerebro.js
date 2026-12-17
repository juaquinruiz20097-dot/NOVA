
const ROX_CEREBRO = {
    version: "5.0.1",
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

    buscarContexto(mensaje) {
        const analisis = this.analizarMensaje(mensaje);

        const palabras = analisis.palabrasClave;

        const recuerdos = obtenerRecuerdos();
        const conocimientos = obtenerConocimientos();

        const recuerdosRelacionados = recuerdos.filter(item => {
            const contenido = this.normalizar(
                item.recuerdo || ""
            );

            return palabras.some(palabra =>
                contenido.includes(palabra)
            );
        });

        const conocimientosRelacionados = conocimientos.filter(item => {
            const contenido = this.normalizar(
                (item.tema || "") + " " +
                (item.conocimiento || "")
            );

            return palabras.some(palabra =>
                contenido.includes(palabra)
            );
        });

        const relacionesRelacionadas = buscarRelaciones(mensaje);

        return {
            analisis,
            tema: this.identificarTema(analisis),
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
            "Identificación del tema",
            "Clasificación de preguntas",
            "Detección de negaciones",
            "Extracción de palabras clave",
            "Búsqueda de recuerdos",
            "Consulta de conocimientos",
            "Consulta de personalidad",
            "Relación entre conceptos",
            "Construcción de contexto"
        ]
    };
}
