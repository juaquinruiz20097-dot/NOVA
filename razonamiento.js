
const ROX_RAZONAMIENTO = {
    version: "2.0.0",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[¿?¡!,.;:]/g, "")
            .trim();
    },

    analizar(mensaje) {
        const palabras = this.normalizar(mensaje)
            .split(/\s+/)
            .filter(palabra => palabra.length > 3);

        const contexto = ROX_CEREBRO.construirContexto(mensaje);

        const conocimientos = contexto.conocimientos || [];

        // Obtener relaciones directamente de la memoria
        const todasLasRelaciones = obtenerRelaciones();

        // Separar relaciones según su estado
        const relacionesVerificadas = todasLasRelaciones.filter(
            relacion =>
                relacion.origen !== "inferencia" ||
                relacion.verificada === true
        );

        const relacionesPendientes = todasLasRelaciones.filter(
            relacion =>
                relacion.origen === "inferencia" &&
                relacion.verificada !== true
        );

        const conclusiones = [];

        // ANALIZAR SOLAMENTE RELACIONES VERIFICADAS
        relacionesVerificadas.forEach(relacion => {
            const contenidoRelacion = this.normalizar(
                relacion.tema1 + " " +
                relacion.tema2 + " " +
                relacion.explicacion
            );

            const coincide = palabras.some(palabra =>
                contenidoRelacion.includes(palabra)
            );

            if (coincide) {
                const conocimientoRelacionado = conocimientos.filter(item => {
                    const contenido = this.normalizar(
                        item.tema + " " + item.conocimiento
                    );

                    return contenido.includes(
                        this.normalizar(relacion.tema1)
                    ) || contenido.includes(
                        this.normalizar(relacion.tema2)
                    );
                });

                conclusiones.push({
                    tipo: "relacion_combinada",
                    tema1: relacion.tema1,
                    tema2: relacion.tema2,
                    relacion: relacion.relacion,
                    explicacion: relacion.explicacion,
                    origen: relacion.origen || "aprendida",
                    verificada: true,
                    conocimientosRelacionados:
                        conocimientoRelacionado.map(item => ({
                            tema: item.tema,
                            conocimiento: item.conocimiento
                        }))
                });
            }
        });

        // DETECTAR RELACIONES PENDIENTES
        const pendientesRelacionados = relacionesPendientes.filter(
            relacion => {
                const contenido = this.normalizar(
                    relacion.tema1 + " " +
                    relacion.tema2 + " " +
                    relacion.explicacion
                );

                return palabras.some(palabra =>
                    contenido.includes(palabra)
                );
            }
        );

        return {
            nombre: "ROX",
            version: this.version,
            mensaje,
            conocimientosAnalizados: conocimientos.length,
            relacionesAnalizadas: relacionesVerificadas.length,
            relacionesPendientes: pendientesRelacionados.length,
            conclusiones,
            pendientes: pendientesRelacionados,
            estado: conclusiones.length > 0
                ? "conclusiones_encontradas"
                : pendientesRelacionados.length > 0
                    ? "solo_inferencias_pendientes"
                    : "informacion_insuficiente",
            fecha: new Date().toISOString()
        };
    }
};

function consultarRazonamiento(mensaje) {
    return ROX_RAZONAMIENTO.analizar(mensaje);
}
