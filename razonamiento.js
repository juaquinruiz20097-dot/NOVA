
const ROX_RAZONAMIENTO = {
    version: "1.0.0",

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
        const relaciones = contexto.relaciones || [];

        const conclusiones = [];

        // COMBINAR CONOCIMIENTOS Y RELACIONES
        relaciones.forEach(relacion => {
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
                    conocimientosRelacionados:
                        conocimientoRelacionado.map(item => ({
                            tema: item.tema,
                            conocimiento: item.conocimiento
                        }))
                });
            }
        });

        return {
            nombre: "ROX",
            version: this.version,
            mensaje,
            conocimientosAnalizados: conocimientos.length,
            relacionesAnalizadas: relaciones.length,
            conclusiones,
            estado: conclusiones.length > 0
                ? "conclusiones_encontradas"
                : "informacion_insuficiente",
            fecha: new Date().toISOString()
        };
    }
};

function consultarRazonamiento(mensaje) {
    return ROX_RAZONAMIENTO.analizar(mensaje);
}
