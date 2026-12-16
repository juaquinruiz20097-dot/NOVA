
const ROX_CONFIANZA = {
    version: "1.0.0",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    },

    evaluar(inferencia) {
        if (!inferencia || !Array.isArray(inferencia.pasos) ||
            inferencia.pasos.length === 0) {
            return {
                puntuacion: 0,
                nivel: "sin_evidencia",
                explicacion: "No hay suficientes datos para evaluar."
            };
        }

        const relaciones = obtenerRelaciones();
        let puntuaciones = [];
        const evidencias = [];

        inferencia.pasos.forEach(paso => {
            const relacion = relaciones.find(item =>
                this.normalizar(item.tema1) ===
                    this.normalizar(paso.tema1) &&
                this.normalizar(item.relacion) ===
                    this.normalizar(paso.relacion) &&
                this.normalizar(item.tema2) ===
                    this.normalizar(paso.tema2)
            );

            if (!relacion) {
                puntuaciones.push(0);
                evidencias.push("relacion_no_encontrada");
                return;
            }

            if (relacion.origen === "inferencia") {
                if (relacion.verificada !== true) {
                    puntuaciones.push(0);
                    evidencias.push("deduccion_no_verificada");
                } else {
                    puntuaciones.push(95);
                    evidencias.push("deduccion_verificada");
                }
            } else {
                puntuaciones.push(85);
                evidencias.push("relacion_original");
            }
        });

        const media = puntuaciones.reduce(
            (total, valor) => total + valor, 0
        ) / puntuaciones.length;

        // Penalizar las cadenas demasiado largas
        const penalizacion =
            Math.max(0, inferencia.pasos.length - 2) * 5;

        const puntuacion = Math.max(
            0,
            Math.min(100, Math.round(media - penalizacion))
        );

        let nivel;

        if (puntuacion >= 85) {
            nivel = "alto";
        } else if (puntuacion >= 70) {
            nivel = "medio";
        } else {
            nivel = "bajo";
        }

        return {
            version: this.version,
            puntuacion,
            nivel,
            profundidad: inferencia.pasos.length,
            penalizacion,
            evidencias,
            explicacion:
                "Puntuación orientativa basada en el origen de las relaciones y la longitud de la cadena. No garantiza que la conclusión sea verdadera."
        };
    },

    evaluarTodas(inferencias) {
        if (!Array.isArray(inferencias)) return [];

        return inferencias.map(inferencia => ({
            conclusion: inferencia.conclusion,
            confianza: this.evaluar(inferencia)
        }));
    }
};

function evaluarConfianza(inferencia) {
    return ROX_CONFIANZA.evaluar(inferencia);
}

function evaluarTodasLasConfianzas(inferencias) {
    return ROX_CONFIANZA.evaluarTodas(inferencias);
}
