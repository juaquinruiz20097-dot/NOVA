
const ROX_INFERENCIA = {
    version: "1.0.0",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    },

    inferir(mensaje) {
        const relaciones = obtenerRelaciones();
        const conocimientos = obtenerConocimientos();

        const consulta = this.normalizar(mensaje);
        const palabras = consulta
            .split(/\s+/)
            .filter(p => p.length > 3);

        const inferencias = [];
        const visitados = new Set();

        // Buscar relaciones relacionadas con la consulta
        const iniciales = relaciones.filter(relacion => {
            const contenido = this.normalizar(
                relacion.tema1 + " " +
                relacion.tema2 + " " +
                relacion.relacion + " " +
                relacion.explicacion
            );

            return palabras.some(p => contenido.includes(p));
        });

        // Explorar relaciones conectadas
        function explorar(relacionActual, profundidad, cadena) {
            if (profundidad > 4) return;

            const clave = relacionActual.id;

            if (visitados.has(clave)) return;
            visitados.add(clave);

            cadena.push({
                tema1: relacionActual.tema1,
                relacion: relacionActual.relacion,
                tema2: relacionActual.tema2
            });

            if (cadena.length > 1) {
                inferencias.push({
                    tipo: "cadena_de_relaciones",
                    pasos: [...cadena],
                    profundidad: cadena.length
                });
            }

            const destino = ROX_INFERENCIA.normalizar(
                relacionActual.tema2
            );

            const siguientes = relaciones.filter(item =>
                !visitados.has(item.id) &&
                ROX_INFERENCIA.normalizar(item.tema1) === destino
            );

            siguientes.forEach(siguiente => {
                explorar(siguiente, profundidad + 1, cadena);
            });

            cadena.pop();
        }

        iniciales.forEach(relacion => {
            explorar(relacion, 1, []);
        });

        // Localizar conocimientos relacionados con las inferencias
        const conocimientosRelacionados = conocimientos.filter(item => {
            const contenido = this.normalizar(
                item.tema + " " + item.conocimiento
            );

            return inferencias.some(inferencia =>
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
            relacionesIniciales: iniciales.length,
            inferencias,
            conocimientosRelacionados,
            totalInferencias: inferencias.length,
            estado: inferencias.length > 0
                ? "inferencias_encontradas"
                : "informacion_insuficiente",
            fecha: new Date().toISOString()
        };
    }
};

function consultarInferencia(mensaje) {
    return ROX_INFERENCIA.inferir(mensaje);
}
