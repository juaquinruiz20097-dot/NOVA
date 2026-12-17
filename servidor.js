
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

// ESTADO DE ROX
app.get("/api/estado", (req, res) => {
    res.json({
        nombre: "ROX",
        version: "6.2.0",
        estado: "servidor_activo",
        cerebro: "preparado",
        relaciones: "activas",
        confianza: "activa",
        contradicciones: "activas",
        inteligenciaArtificial: false
    });
});

// PROCESAMIENTO DEL CONTEXTO
function procesarContexto(contexto, mensaje) {
    const datos = contexto && typeof contexto === "object"
        ? contexto
        : {};

    const conocimientos = Array.isArray(datos.conocimientos)
        ? datos.conocimientos
        : [];

    const recuerdos = Array.isArray(datos.recuerdos)
        ? datos.recuerdos
        : [];

    const relaciones = Array.isArray(datos.relaciones)
        ? datos.relaciones
        : [];

    const inferencias = Array.isArray(datos.inferencias)
        ? datos.inferencias
        : [];

    const confianza = Array.isArray(datos.confianza)
        ? datos.confianza
        : [];

    const contradicciones =
        datos.contradicciones &&
        typeof datos.contradicciones === "object"
            ? datos.contradicciones
            : { total: 0, estado: "sin_datos" };

    return {
        conocimientos,
        recuerdos,
        relaciones,
        inferencias,
        confianza,
        contradicciones,
        cantidadConocimientos: conocimientos.length,
        cantidadRecuerdos: recuerdos.length,
        cantidadRelaciones: relaciones.length,
        cantidadInferencias: inferencias.length,
        mensaje
    };
}

// NORMALIZAR TEXTO PARA EVITAR REPETICIONES
function normalizarTexto(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

// ELIMINAR CONOCIMIENTOS REPETIDOS
function obtenerConocimientosUnicos(conocimientos) {
    const vistos = new Set();

    return conocimientos.filter(item => {
        if (!item || !item.conocimiento) return false;

        const clave = normalizarTexto(
            `${item.tema || ""}|${item.conocimiento}`
        );

        if (vistos.has(clave)) return false;

        vistos.add(clave);
        return true;
    });
}

// CONSTRUIR RESPUESTA CON CONOCIMIENTOS
function responderConConocimientos(conocimientos) {
    const unicos = obtenerConocimientosUnicos(conocimientos);

    return unicos.slice(0, 3).map(item =>
        `Tema: ${item.tema || "Sin clasificar"}\n${item.conocimiento}`
    ).join("\n\n");
}

// CONSTRUIR RESPUESTA CON RELACIONES
function responderConRelaciones(relaciones) {
    const vistas = new Set();

    return relaciones.slice(0, 5).map(item => {
        if (!item.tema1 || !item.tema2 || !item.relacion) {
            return "";
        }

        const clave = normalizarTexto(
            `${item.tema1}|${item.relacion}|${item.tema2}`
        );

        if (vistas.has(clave)) return "";

        vistas.add(clave);

        let texto =
            `${item.tema1} ${item.relacion} ${item.tema2}`;

        if (item.explicacion) {
            texto += `\nExplicación: ${item.explicacion}`;
        }

        return texto;
    }).filter(Boolean).join("\n\n");
}

// CONSTRUIR RESPUESTA SOBRE INFERENCIAS
function responderConInferencias(inferencias, confianza) {
    if (!Array.isArray(inferencias)) return "";

    const vistas = new Set();

    return inferencias.slice(0, 3).map(item => {
        if (!item || !item.conclusion) return "";

        const clave = normalizarTexto(item.conclusion);

        if (vistas.has(clave)) return "";

        vistas.add(clave);

        const evaluacion = confianza.find(
            dato => dato.conclusion === item.conclusion
        );

        let texto = item.conclusion;

        if (evaluacion && evaluacion.confianza) {
            texto +=
                `\nConfianza orientativa: ${evaluacion.confianza.puntuacion}/100`;

            texto +=
                `\nNivel: ${evaluacion.confianza.nivel}`;
        }

        texto +=
            "\nConclusión inferida por ROX; puede necesitar verificación.";

        return texto;
    }).filter(Boolean).join("\n\n");
}

// ANÁLISIS DE CONTRADICCIONES
function responderConContradicciones(contradicciones) {
    if (!contradicciones || !contradicciones.analisisPregunta) {
        return "";
    }

    const analisis = contradicciones.analisisPregunta;

    if (!analisis.analizada) return "";

    if (analisis.totalCoincidencias > 0) {
        const resultados = Array.isArray(analisis.resultados)
            ? analisis.resultados
            : [];

        const afirmaciones = resultados
            .map(item => item.conocimiento)
            .filter(Boolean)
            .map(item =>
                `Tema: ${item.tema}\n${item.conocimiento}`
            );

        return [
            "He encontrado información almacenada que apunta en sentido contrario a la afirmación consultada.",
            `Coincidencias encontradas: ${analisis.totalCoincidencias}.`,
            afirmaciones.join("\n\n"),
            "Esto señala una posible incompatibilidad entre la pregunta y los conocimientos almacenados. No constituye una contradicción confirmada."
        ].filter(Boolean).join("\n\n");
    }

    return analisis.mensaje || "";
}

// GENERAR EXPLICACIÓN INTEGRADA
function generarRespuestaLocal(mensaje, contexto) {
    const texto = normalizarTexto(mensaje);
    const datos = procesarContexto(contexto, mensaje);

    if (/^(hola|buenas|hey)\b/.test(texto)) {
        return "¡Hola! Soy ROX. Estoy preparada para consultar mis conocimientos, relacionar conceptos y evaluar mis conclusiones.";
    }

    const conocimientos =
        obtenerConocimientosUnicos(datos.conocimientos);

    const relaciones =
        responderConRelaciones(datos.relaciones);

    const inferencias =
        responderConInferencias(
            datos.inferencias,
            datos.confianza
        );

    const contradicciones =
        responderConContradicciones(datos.contradicciones);

    const partes = [];

    // EXPLICACIÓN PRINCIPAL
    if (conocimientos.length > 0) {
        partes.push(
            "INFORMACIÓN RELEVANTE:\n" +
            responderConConocimientos(conocimientos)
        );
    }

    // CONEXIONES ENTRE CONCEPTOS
    if (relaciones) {
        partes.push(
            "CONEXIONES ENCONTRADAS:\n" + relaciones
        );
    }

    // CONCLUSIONES
    if (inferencias) {
        partes.push(
            "CONCLUSIONES INFERIDAS:\n" + inferencias
        );
    }

    // CONTRADICCIONES
    if (contradicciones) {
        partes.push(
            "REVISIÓN DE LA AFIRMACIÓN:\n" + contradicciones
        );
    }

    // POSIBLES CONTRADICCIONES GENERALES
    if (datos.contradicciones.total > 0) {
        partes.push(
            `ADVERTENCIA: Hay ${datos.contradicciones.total} posibles contradicciones almacenadas que necesitan revisión.`
        );
    }

    if (partes.length > 0) {
        return (
            "He analizado tu mensaje y he reunido la información relevante:\n\n" +
            partes.join("\n\n") +
            "\n\nFuente: conocimientos almacenados y razonamiento interno de ROX."
        );
    }

    if (/\b(quien|que|como|cuando|donde|por que|cuanto)\b/.test(texto)) {
        return "Todavía no tengo información suficiente para responder a esa pregunta. Puedes enseñarme sobre ese tema desde el apartado Aprendizaje.";
    }

    return "He recibido tu mensaje y lo he procesado. Mis capacidades de conversación siguen en desarrollo.";
}

// CONVERSACIÓN
app.post("/api/chat", (req, res) => {
    try {
        const mensaje = req.body.mensaje;
        const contexto = req.body.contexto || {};

        if (!mensaje || typeof mensaje !== "string") {
            return res.status(400).json({
                error: "Escribe un mensaje válido."
            });
        }

        const datos = procesarContexto(contexto, mensaje);

        const respuesta = generarRespuestaLocal(
            mensaje,
            contexto
        );

        res.json({
            nombre: "ROX",
            version: "6.2.0",
            respuesta,

            conocimientosConsultados:
                datos.cantidadConocimientos,

            recuerdosConsultados:
                datos.cantidadRecuerdos,

            relacionesConsultadas:
                datos.cantidadRelaciones,

            inferenciasConsultadas:
                datos.cantidadInferencias,

            contradiccionesDetectadas:
                datos.contradicciones.total,

            contradiccionesPregunta:
                datos.contradicciones.analisisPregunta
                    ? datos.contradicciones.analisisPregunta.totalCoincidencias
                    : 0,

            modo: "procesamiento_local_con_razonamiento"
        });

    } catch (error) {
        console.error("Error en ROX:", error);

        res.status(500).json({
            error: "Ha ocurrido un error al procesar el mensaje."
        });
    }
});

// INICIAR SERVIDOR
app.listen(PORT, () => {
    console.log(`ROX 6.2.0 funcionando en el puerto ${PORT}`);
});
