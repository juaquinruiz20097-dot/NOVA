
const ROX_APRENDIZAJE_INFERENCIAL = {
    version: "1.0.0",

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
            if (!Array.isArray(inferencia.pasos)) return;

            inferencia.pasos.forEach(paso => {
                if (!paso.tema1 || !paso.tema2 || !paso.relacion) {
                    return;
                }

                const tema1 = this.normalizar(paso.tema1);
                const tema2 = this.normalizar(paso.tema2);
                const relacion = this.normalizar(paso.relacion);

                const existe = relaciones.some(item =>
                    this.normalizar(item.tema1) === tema1 &&
                    this.normalizar(item.tema2) === tema2 &&
                    this.normalizar(item.relacion) === relacion
                );

                if (existe) {
                    duplicadas++;
                    return;
                }

                const nueva = {
                    id: crypto.randomUUID(),
                    tema1: paso.tema1,
                    tema2: paso.tema2,
                    relacion: paso.relacion,
                    explicacion: "Relación incorporada mediante aprendizaje inferencial.",
                    origen: "inferencia",
                    verificada: false,
                    fecha: new Date().toISOString()
                };

                relaciones.push(nueva);
                aprendidas.push(nueva);
            });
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
