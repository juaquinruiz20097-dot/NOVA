
const ROX_INFERENCIA = {
    version: "3.0.0",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    },

    inferir(mensaje) {
        const todasLasRelaciones = obtenerRelaciones();
        const conocimientos = obtenerConocimientos();

        // Solo utilizar relaciones originales o inferencias verificadas
        const relaciones = todasLasRelaciones.filter(relacion =>
            relacion.origen !== "inferencia" ||
            relacion.verificada === true
        );

        const relacionesDescartadas =
            todasLasRelaciones.length - relaciones.length;

        const consulta = this.normalizar(mensaje);
        const palabras = consulta
            .split(/\s+/)
            .filter(p => p.length > 3);

        const inferencias = [];

        // Buscar relaciones que coincidan con la consulta
        const iniciales = relaciones.filter(relacion => {
            const contenido = this.normalizar(
                relacion.tema1 + " " +
                relacion.tema2 + " " +
                relacion.relacion + " " +
                relacion.explicacion
            );

            return palabras.some(p => contenido.includes(p));
        });

        // Explorar cadenas de relaciones conectadas
        function explorar(relacionActual, cadena, visitados) {
            if (cadena.length >= 4) return;

            if (visitados.has(relacionActual.id)) return;

            const nuevaCadena = [
                ...cadena,
                {
                    tema1: relacionActual.tema1,
                    relacion: relacionActual.relacion,
                    tema2: relacionActual.tema2
                }
            ];

            const nuevosVisitados = new Set(visitados);
            nuevosVisitados.add(relacionActual.id);

            if (nuevaCadena.length >= 2) {
                inferencias.push({
                    tipo: "cadena_de_relaciones",
                    pasos: nuevaCadena,
                    profundidad: nuevaCadena.length,
                    conclusion:
                        ROX_INFERENCIA.construirConclusion(nuevaCadena)
                });
            }

            const destino = ROX_INFERENCIA.normalizar(
                relacionActual.tema2
            );

            const siguientes = relaciones.filter(item =>
                !nuevosVisitados.has(item.id) &&
                ROX_INFERENCIA.normalizar(item.tema1) === destino
            );

            siguientes.forEach(siguiente => {
                explorar(siguiente, nuevaCadena, nuevosVisitados);
            });
        }

        iniciales.forEach(relacion => {
            explorar(relacion, [], new Set());
        });

        // Evitar cadenas duplicadas
        const unicas = [];
        const claves = new Set();

        inferencias.forEach(inferencia => {
            const clave = inferencia.pasos.map(paso =>
                this.normalizar(
                    paso.tema1 + paso.relacion + paso.tema2
                )
            ).join("|");

            if (!claves.has(clave)) {
                claves.add(clave);
                unicas.push(inferencia);
            }
        });

        // Buscar conocimientos relacionados
        const conocimientosRelacionados = conocimientos.filter(item => {
            const contenido = this.normalizar(
                item.tema + " " + item.conocimiento
            );

            return unicas.some(inferencia =>
                inferencia.pasos.some(paso =>
                    contenido.includes(this.normalizar(paso.tema1)) ||
                    contenido.includes(this.normalizar(paso.tema2))
                )
            );
        });

        return {
            nombre: "ROX",
            version: this.version,
            mensaje,

            relacionesTotales: todasLasRelaciones.length,
            relacionesAnalizadas: relaciones.length,
            relacionesDescartadas,

            relacionesIniciales: iniciales.length,
            inferencias: unicas,
            conocimientosRelacionados,

            conclusiones: unicas.map(item => item.conclusion),
            totalInferencias: unicas.length,

            estado: unicas.length > 0
                ? "inferencias_encontradas"
                : "informacion_insuficiente",

            fecha: new Date().toISOString()
        };
    },

    construirConclusion(pasos) {
        if (!pasos.length) return "";

        let conclusion = pasos[0].tema1;

        pasos.forEach((paso, indice) => {
            if (indice === 0) {
                conclusion += " " +
                    paso.relacion + " " + paso.tema2;
            } else {
                conclusion += ", que " +
                    paso.relacion + " " + paso.tema2;
            }
        });

        return conclusion + ".";
    }
};

function consultarInferencia(mensaje) {
    return ROX_INFERENCIA.inferir(mensaje);
}
