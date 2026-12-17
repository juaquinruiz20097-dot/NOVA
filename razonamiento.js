
const ROX_RAZONAMIENTO = {
    version: "3.0.0",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[¿?¡!,.;:]/g, "")
            .trim();
    },

    calcularRelevancia(contenido, temaPrincipal, conceptosSecundarios, palabrasClave) {
        const texto = this.normalizar(contenido);
        let puntuacion = 0;

        if (temaPrincipal && texto.includes(temaPrincipal)) {
            puntuacion += 3;
        }

        conceptosSecundarios.forEach(concepto => {
            if (texto.includes(concepto)) {
                puntuacion += 2;
            }
        });

        palabrasClave.forEach(palabra => {
            if (texto.includes(palabra)) {
                puntuacion += 1;
            }
        });

        return puntuacion;
    },

    analizar(mensaje) {
        const contexto = ROX_CEREBRO.construirContexto(mensaje);

        const conocimientos = contexto.conocimientos || [];

        const palabrasClave = contexto.palabrasClave || [];

        const conceptosSecundarios =
            contexto.conceptosSecundarios || [];

        const temaPrincipal =
            palabrasClave.length > 0
                ? palabrasClave[0]
                : "";

        const relacionesMemoria =
            typeof obtenerRelaciones === "function"
                ? obtenerRelaciones()
                : [];

        // SEPARAR RELACIONES VERIFICADAS Y PENDIENTES
        const relacionesVerificadas = relacionesMemoria.filter(
            relacion =>
                relacion.origen !== "inferencia" ||
                relacion.verificada === true
        );

        const relacionesPendientes = relacionesMemoria.filter(
            relacion =>
                relacion.origen === "inferencia" &&
                relacion.verificada !== true
        );

        // PRIORIZAR RELACIONES RELEVANTES
        const relacionesRelevantes = relacionesVerificadas
            .map(relacion => {
                const contenido =
                    relacion.tema1 + " " +
                    relacion.tema2 + " " +
                    relacion.explicacion;

                return {
                    ...relacion,
                    relevancia: this.calcularRelevancia(
                        contenido,
                        temaPrincipal,
                        conceptosSecundarios,
                        palabrasClave
                    )
                };
            })
            .filter(relacion => relacion.relevancia > 0)
            .sort((a, b) => b.relevancia - a.relevancia)
            .slice(0, 5);

        const conclusiones = [];

        // COMBINAR RELACIONES VERIFICADAS CON CONOCIMIENTOS
        relacionesRelevantes.forEach(relacion => {
            const conocimientoRelacionado = conocimientos
                .map(item => {
                    const contenido =
                        (item.tema || "") + " " +
                        (item.conocimiento || "");

                    return {
                        ...item,
                        puntuacion: this.calcularRelevancia(
                            contenido,
                            relacion.tema1,
                            [relacion.tema2],
                            palabrasClave
                        )
                    };
                })
                .filter(item => item.puntuacion > 0)
                .sort((a, b) => b.puntuacion - a.puntuacion)
                .slice(0, 5);

            conclusiones.push({
                tipo: "relacion_combinada",
                tema1: relacion.tema1,
                tema2: relacion.tema2,
                relacion: relacion.relacion,
                explicacion: relacion.explicacion,
                origen: relacion.origen || "aprendida",
                verificada: true,
                relevancia: relacion.relevancia,

                conocimientosRelacionados:
                    conocimientoRelacionado.map(item => ({
                        tema: item.tema,
                        conocimiento: item.conocimiento,
                        relevancia: item.relevancia || item.puntuacion
                    }))
            });
        });

        // DETECTAR INFERENCIAS PENDIENTES RELACIONADAS
        const pendientesRelacionados = relacionesPendientes
            .map(relacion => {
                const contenido =
                    relacion.tema1 + " " +
                    relacion.tema2 + " " +
                    relacion.explicacion;

                return {
                    ...relacion,
                    relevancia: this.calcularRelevancia(
                        contenido,
                        temaPrincipal,
                        conceptosSecundarios,
                        palabrasClave
                    )
                };
            })
            .filter(relacion => relacion.relevancia > 0)
            .sort((a, b) => b.relevancia - a.relevancia)
            .slice(0, 5);

        return {
            nombre: "ROX",
            version: this.version,
            mensaje,

            temaPrincipal,
            conceptosSecundarios,

            conocimientosAnalizados: conocimientos.length,
            relacionesAnalizadas: relacionesRelevantes.length,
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
