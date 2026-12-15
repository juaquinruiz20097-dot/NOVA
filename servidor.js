
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

// Comprobar que NOVA está funcionando
app.get("/api/estado", (req, res) => {
    res.json({
        nombre: "NOVA",
        estado: "servidor_activo",
        inteligenciaArtificial: Boolean(process.env.GEMINI_API_KEY)
    });
});

// Conversación con NOVA
app.post("/api/chat", async (req, res) => {
    try {
        const mensaje = req.body.mensaje;

        if (!mensaje || typeof mensaje !== "string") {
            return res.status(400).json({
                error: "Escribe un mensaje válido."
            });
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(503).json({
                error: "El cerebro de NOVA todavía no está conectado."
            });
        }

        const respuesta = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: mensaje }]
                    }]
                })
            }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            return res.status(502).json({
                error: "No se pudo contactar con Gemini."
            });
        }

        const texto =
            datos.candidates?.[0]?.content?.parts?.[0]?.text;

        res.json({
            respuesta: texto || "No he podido generar una respuesta."
        });

    } catch (error) {
        res.status(500).json({
            error: "Ha ocurrido un error en NOVA."
        });
    }
});

app.listen(PORT, () => {
    console.log(`NOVA funcionando en el puerto ${PORT}`);
});
