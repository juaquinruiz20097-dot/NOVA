
const ROX_EXPLICABILIDAD = {
    version: "1.0.0",

    analizarOrigen(conocimiento) {
        if (!conocimiento) {
            return "origen_desconocido";
        }

        if (conocimiento.origen === "inferencia") {
            return conocimiento.verificada === true
                ? "deduccion_verificada"
                : "deduccion_pendiente";
        }

        if (conocimiento.fuente === "Motor de inferencia") {
            return "deduccion_propia";
        }

        return "memoria_original";
    },

    explicarRelacion(relacion) {
        if (!relacion) {
            return {
                origen: "desconocido",
                explicacion: "No se encontró información sobre esta relación."
            };
        }

        if (relacion.origen === "inferencia") {
            return {
                origen: relacion.verificada === true
                    ? "deduccion_verificada"
                    : "deduccion_pendiente",

                explicacion: relacion.explicacion ||
                    "Esta relación fue generada mediante inferencia.",

                verificada: relacion.verificada === true
            };
        }

        return {
            origen: "relacion_aprendida",
            explicacion: relacion.explicacion ||
                "Esta relación procede de la memoria original.",

            verificada: null
        };
    },

    explicarConclusion(conclusion) {
        if (!conclusion) {
            return {
                origen: "desconocido",
                explicacion: "No hay una conclusión que explicar."
            };
        }

        return {
            origen: "deduccion_propia",
            conclusion,
            explicacion:
                "ROX ha construido esta conclusión combinando relaciones almacenadas."
        };
    }
};

function explicarOrigen(conocimiento) {
    return ROX_EXPLICABILIDAD.analizarOrigen(conocimiento);
}

function explicarRelacion(relacion) {
    return ROX_EXPLICABILIDAD.explicarRelacion(relacion);
}

function explicarConclusion(conclusion) {
    return ROX_EXPLICABILIDAD.explicarConclusion(conclusion);
}
