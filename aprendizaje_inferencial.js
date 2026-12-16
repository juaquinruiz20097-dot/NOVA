
const ROX_APRENDIZAJE_INFERENCIAL = {
    version: "2.0.0",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    },

    aprender(inferencias) {
        if (!Array.isArray(inferencias)) {
            return {
                aprendidas: [],
                duplicadas: 0,
                total: 0
            };
        }

        const relaciones = obtenerRelaciones();
        const aprendidas = [];
        let duplicadas = 0;

        inferencias.forEach(inferencia => {
            if (!Array.isArray(inferencia.pasos) ||
                inferencia.pasos.length < 2) {
                return;
            }

            const pasos = inferencia.pasos;

            const temaInicial = pasos[0].tema1;
            const temaFinal = pasos[pasos.length - 1].tema2;

            const tema1 = this.normalizar(temaInicial);
            const tema2 = this.normalizar(temaFinal);

            if (!tema1 || !tema2 || tema1 === tema2) return;

            const relacionNueva =
                "se conecta mediante una cadena con";

            const existe = relaciones.some(item =>
                this.normalizar(item.tema1) === tema1 &&
                this.normalizar(item.tema2) === tema2 &&
                this.normalizar(item.relacion) ===
                    this.normalizar(relacionNueva)
            );

            if (existe) {
                duplicadas++;
                return;
            }

            const explicacion = pasos.map(paso =>
                paso.tema1 + " " +
                paso.relacion + " " +
                paso.tema2
            ).join("; ");

            const nueva = {
                id: crypto.randomUUID(),
                tema1: temaInicial,
                tema2: temaFinal,
                relacion: relacionNueva,
                explicacion:
                    "Relación deducida mediante esta cadena: " +
                    explicacion,
                origen: "inferencia",
                verificada: false,
                fecha: new Date().toISOString()
            };

            relaciones.push(nueva);
            aprendidas.push(nueva);
        });

        if (aprendidas.length > 0) {
            localStorage.setItem(
                CLAVE_RELACIONES,
                JSON.stringify(relaciones)
            );
        }

        return {
            version: this.version,
            aprendidas,
            duplicadas,
            total: aprendidas.length,
            estado: "aprendizaje_completado"
        };
    }
};

function aprenderPorInferencia(inferencias) {
    return ROX_APRENDIZAJE_INFERENCIAL.aprender(inferencias);
}
