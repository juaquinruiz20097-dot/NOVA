
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

// ESTADO DE ROX
app.get("/api/estado", (req, res) => {
    res.json({
        nombre: "ROX",
        version: "6.0.0",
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

    const contradicciones = datos.contradicciones &&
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

// CONSTRUIR RESPUESTA CON CONOCIMIENTOS
function responderConocimientos(conocimientos) {
    return conocimientos.slice(0, 3).map(item =>
        `Tema: ${item.tema}\n${item.conocimiento}`
    ).join("\n\n");
}

// CONSTRUIR RESPUESTA CON RELACIONES
function responderConRelaciones(relaciones) {
    return relaciones.slice(0, 5).map(item => {
        let texto =
            `${item.tema1} ${item.relacion} ${item.tema2}`;

        if (item.explicacion) {
            texto += `\nExplicación: ${item.explicacion}`;
        }

        return texto;
    }).join("\n\n");
}

// CONSTRUIR RESPUESTA CON INFERENCIAS
function responderConInferencias(inferencias, confianza) {
    return inferencias.slice(0, 3).map((item, indice) => {
        const evaluacion = confianza.find(
            dato => dato.conclusion === item.conclusion
        );

        let texto = `Conclusión: ${item.conclusion}`;

        if (evaluacion && evaluacion.confianza) {
            texto +=
                `\nConfianza orientativa: ${evaluacion.confianza.puntuacion}/100`;
            texto +=
                `\nNivel: ${evaluacion.confianza.nivel}`;
        }

        texto +=
            "\nEsta conclusión es una inferencia de ROX y puede necesitar verificación.";

        return texto;
    }).join("\n\n");
}

// GENERADOR LOCAL DE RESPUESTAS
function generarRespuestaLocal(mensaje, contexto) {
    const texto = mensaje.toLowerCase().trim();
    const datos = procesarContexto(contexto, mensaje);

    if (/^(hola|buenas|hey)\b/.test(texto)) {
        return "¡Hola! Soy ROX. Estoy preparada para consultar mis conocimientos, relacionar conceptos y evaluar mis conclusiones.";
    }

    const tieneConocimientos = datos.conocimientos.length > 0;
    const tieneRelaciones = datos.relaciones.length > 0;
    const tieneInferencias = datos.inferencias.length > 0;

    if (
        tieneConocimientos ||
        tieneRelaciones ||
        tieneInferencias
    ) {
        let respuesta =
            "He analizado tu mensaje utilizando mis sistemas internos:\n\n";

        if (tieneConocimientos) {
            respuesta +=
                "CONOCIMIENTOS:\n" +
                responderConocimientos(datos.conocimientos) +
                "\n\n";
        }

        if (tieneRelaciones) {
            respuesta +=
                "RELACIONES:\n" +
                responderConRelaciones(datos.relaciones) +
                "\n\n";
        }

        if (tieneInferencias) {
            respuesta +=
                "INFERENCIAS:\n" +
                responderConInferencias(
                    datos.inferencias,
                    datos.confianza
                ) +
                "\n\n";
        }

        if (datos.contradicciones.total > 0) {
            respuesta +=
                "ADVERTENCIA: He detectado " +
                datos.contradicciones.total +
                " posibles contradicciones que necesitan revisión.\n\n";
        }

        respuesta +=
            "Fuente: información almacenada y razonamiento interno de ROX.";

        return respuesta;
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
        const contexto = req.body.contexto;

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
            version: "6.0.0",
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
    console.log(`ROX 6.0.0 funcionando en el puerto ${PORT}`);
});
