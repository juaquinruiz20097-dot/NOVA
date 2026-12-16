
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

// ESTADO DE ROX
app.get("/api/estado", (req, res) => {
    res.json({
        nombre: "ROX",
        version: "5.0.0",
        estado: "servidor_activo",
        cerebro: "preparado",
        relaciones: "activas",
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

    return {
        conocimientos,
        recuerdos,
        relaciones,
        cantidadConocimientos: conocimientos.length,
        cantidadRecuerdos: recuerdos.length,
        cantidadRelaciones: relaciones.length,
        mensaje
    };
}

// CONSTRUIR RESPUESTA CON CONOCIMIENTOS
function responderConocimientos(conocimientos) {
    const resultados = conocimientos.slice(0, 3);

    return resultados.map(item =>
        `Tema: ${item.tema}\n${item.conocimiento}`
    ).join("\n\n");
}

// CONSTRUIR RESPUESTA CON RELACIONES
function responderConRelaciones(relaciones) {
    const resultados = relaciones.slice(0, 5);

    return resultados.map(item => {
        let texto =
            `${item.tema1} ${item.relacion} ${item.tema2}`;

        if (item.explicacion) {
            texto += `\nExplicación: ${item.explicacion}`;
        }

        return texto;
    }).join("\n\n");
}

// GENERADOR LOCAL DE RESPUESTAS
function generarRespuestaLocal(mensaje, contexto) {
    const texto = mensaje.toLowerCase().trim();

    const datos = procesarContexto(contexto, mensaje);

    if (/^(hola|buenas|hey)\b/.test(texto)) {
        return "¡Hola! Soy ROX. Estoy preparada para conversar, consultar mis conocimientos y relacionar conceptos almacenados.";
    }

    const tieneConocimientos = datos.conocimientos.length > 0;
    const tieneRelaciones = datos.relaciones.length > 0;

    if (tieneConocimientos || tieneRelaciones) {
        let respuesta =
            "He encontrado información relacionada en mi base de conocimientos:\n\n";

        if (tieneConocimientos) {
            respuesta +=
                responderConocimientos(datos.conocimientos);
        }

        if (tieneRelaciones) {
            respuesta +=
                (tieneConocimientos ? "\n\nRelaciones entre conceptos:\n\n" : "")
                + responderConRelaciones(datos.relaciones);
        }

        respuesta +=
            "\n\nFuente: información almacenada en mi memoria de conocimientos y relaciones.";

        return respuesta;
    }

    if (/\b(quien|que|como|cuando|donde|por que|cuanto)\b/.test(texto)) {
        return "Todavía no tengo información suficiente para responder a esa pregunta. Puedes enseñarme sobre ese tema desde el apartado Aprendizaje.";
    }

    return "He recibido tu mensaje y lo he procesado. Todavía estoy desarrollando mis capacidades de conversación y aprendizaje.";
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
            version: "5.0.0",
            respuesta,
            conocimientosConsultados: datos.cantidadConocimientos,
            recuerdosConsultados: datos.cantidadRecuerdos,
            relacionesConsultadas: datos.cantidadRelaciones,
            modo: "procesamiento_local"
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
    console.log(`ROX funcionando en el puerto ${PORT}`);
});
