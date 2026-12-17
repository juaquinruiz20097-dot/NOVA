
const ROX_CONTRADICCIONES = {
    version: "2.0.0",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[.,;:¿?¡!]/g, "")
            .replace(/\s+/g, " ")
            .trim();
    },

    contieneNegacion(texto) {
        const negaciones = [
            "no ",
            "nunca ",
            "jamas ",
            "sin "
        ];

        return negaciones.some(n =>
            (" " + texto).includes(" " + n.trim() + " ")
        ) || texto.startsWith("no ");
    },

    detectar() {
        const conocimientos = obtenerConocimientos();
        const contradicciones = [];

        for (let i = 0; i < conocimientos.length; i++) {
            for (let j = i + 1; j < conocimientos.length; j++) {

                const primero = conocimientos[i];
                const segundo = conocimientos[j];

                if (!primero.tema || !segundo.tema) continue;

                if (
                    this.normalizar(primero.tema) !==
                    this.normalizar(segundo.tema)
                ) continue;

                const texto1 = this.normalizar(primero.conocimiento);
                const texto2 = this.normalizar(segundo.conocimiento);

                if (texto1 === texto2) continue;

                const palabras1 = texto1.split(" ");
                const palabras2 = texto2.split(" ");

                const base1 = palabras1.filter(p => p.length > 2);
                const base2 = palabras2.filter(p => p.length > 2);

                const compartidas = base1.filter(p =>
                    base2.includes(p)
                );

                const negacion1 = this.contieneNegacion(texto1);
                const negacion2 = this.contieneNegacion(texto2);

                if (
                    compartidas.length >= 3 &&
                    negacion1 !== negacion2
                ) {
                    contradicciones.push({
                        conocimiento1: primero,
                        conocimiento2: segundo,
                        tipo: "posible_contradiccion",
                        explicacion:
                            "Dos conocimientos del mismo tema presentan afirmaciones similares con diferente polaridad.",
                        estado: "pendiente_de_revision"
                    });
                }
            }
        }

        return {
            nombre: "ROX",
            version: this.version,
            totalContradicciones: contradicciones.length,
            contradicciones,
            estado: contradicciones.length > 0
                ? "contradicciones_detectadas"
                : "sin_contradicciones_detectadas",
            fecha: new Date().toISOString()
        };
    },

    analizarPregunta(pregunta) {
        const texto = this.normalizar(pregunta);
        const conocimientos = obtenerConocimientos();
        const resultados = [];

        const patrones = [
            {
                expresion: /sin planchas|no utiliza planchas|no usa planchas/,
                concepto: "planchas",
                polaridad: false
            },
            {
                expresion: /utiliza planchas|usa planchas|con planchas/,
                concepto: "planchas",
                polaridad: true
            }
        ];

        const patronDetectado = patrones.find(p =>
            p.expresion.test(texto)
        );

        if (!patronDetectado) {
            return {
                analizada: false,
                resultados: [],
                mensaje: "No he identificado una afirmación que pueda contrastar."
            };
        }

        conocimientos.forEach(item => {
            const contenido = this.normalizar(item.conocimiento);

            if (
                this.normalizar(item.tema).includes("impresion offset") ||
                contenido.includes("impresion offset")
            ) {
                const hablaDePlanchas =
                    contenido.includes("plancha");

                const afirmacionPositiva =
                    hablaDePlanchas &&
                    !this.contieneNegacion(contenido);

                if (
                    hablaDePlanchas &&
                    afirmacionPositiva !== patronDetectado.polaridad
                ) {
                    resultados.push({
                        conocimiento: item,
                        tipo: "afirmacion_opuesta",
                        estado: "requiere_aclaracion"
                    });
                }
            }
        });

        return {
            analizada: true,
            concepto: patronDetectado.concepto,
            afirmacionConsultada: patronDetectado.polaridad,
            totalCoincidencias: resultados.length,
            resultados,
            mensaje: resultados.length > 0
                ? "He encontrado conocimientos que apuntan en sentido contrario a la afirmación consultada. No significa que la pregunta sea falsa."
                : "No he encontrado información suficiente para contrastar la afirmación."
        };
    }
};

function detectarContradicciones() {
    return ROX_CONTRADICCIONES.detectar();
}

function analizarContradiccionPregunta(pregunta) {
    return ROX_CONTRADICCIONES.analizarPregunta(pregunta);
}
