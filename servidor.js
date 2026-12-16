
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

// ESTADO DE NOVA
app.get("/api/estado", (req, res) => {
    res.json({
        nombre: "NOVA",
        version: "4.0.0",
        estado: "servidor_activo",
        cerebro: "preparado",
        inteligenciaArtificial: false
    });
});

// PROCESAMIENTO LOCAL DEL CONTEXTO
function procesarContexto(contexto, mensaje) {
    if (!contexto || typeof contexto !== "object") {
        return [];
    }

    const conocimientos = Array.isArray(contexto.conocimientos)
        ? contexto.conocimientos
        : [];

    const recuerdos = Array.isArray(contexto.recuerdos)
        ? contexto.recuerdos
        : [];

    return {
        conocimientos,
        recuerdos,
        cantidadConocimientos: conocimientos.length,
        cantidadRecuerdos: recuerdos.length,
        mensaje
    };
}

// GENERADOR LOCAL DE RESPUESTAS
function generarRespuestaLocal(mensaje, contexto) {
    const texto = mensaje.toLowerCase().trim();

    const datos = procesarContexto(contexto, mensaje);

    if (/^(hola|buenas|hey)\b/.test(texto)) {
        return "¡Hola! Soy NOVA. Estoy preparada para conversar y consultar la información que tengo almacenada.";
    }

    if (datos.conocimientos.length > 0) {
        const resultados = datos.conocimientos.slice(0, 3);

        const respuestas = resultados.map(item => {
            return `Tema: ${item.tema}\n${item.conocimiento}`;
        });

        return "He encontrado información relacionada en mi base de conocimientos:\n\n"
            + respuestas.join("\n\n")
            + "\n\nFuente: información almacenada en mi memoria de conocimientos.";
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

        const respuesta = generarRespuestaLocal(
            mensaje,
            contexto
        );

        res.json({
            nombre: "NOVA",
            version: "4.0.0",
            respuesta,
            conocimientosConsultados:
                contexto?.conocimientos?.length || 0,
            modo: "procesamiento_local"
        });

    } catch (error) {
        console.error("Error en NOVA:", error);

        res.status(500).json({
            error: "Ha ocurrido un error al procesar el mensaje."
        });
    }
});

// INICIAR SERVIDOR
app.listen(PORT, () => {
    console.log(`NOVA funcionando en el puerto ${PORT}`);
});
