
const ROX_CONTRADICCIONES = {
    version: "1.0.0",

    normalizar(texto) {
        return String(texto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[.,;:¿?¡!]/g, "")
            .replace(/\s+/g, " ")
            .trim();
    },

    detectar() {
        const conocimientos = obtenerConocimientos();
        const contradicciones = [];

        const negaciones = [
            "no ",
            "nunca ",
            "jamás ",
            "sin "
        ];

        for (let i = 0; i < conocimientos.length; i++) {
            for (let j = i + 1; j < conocimientos.length; j++) {

                const primero = conocimientos[i];
                const segundo = conocimientos[j];

                const texto1 = this.normalizar(
                    primero.conocimiento
                );

                const texto2 = this.normalizar(
                    segundo.conocimiento
                );

                if (!primero.tema || !segundo.tema) continue;

                if (
                    this.normalizar(primero.tema) !==
                    this.normalizar(segundo.tema)
                ) continue;

                if (texto1 === texto2) continue;

                const palabras1 = texto1.split(" ");
                const palabras2 = texto2.split(" ");

                const base1 = palabras1.filter(p =>
                    !negaciones.some(n => p.startsWith(n.trim()))
                );

                const base2 = palabras2.filter(p =>
                    !negaciones.some(n => p.startsWith(n.trim()))
                );

                const compartenPalabras =
                    base1.filter(p => base2.includes(p));

                const contieneNegacion1 = negaciones.some(n =>
                    texto1.includes(n)
                );

                const contieneNegacion2 = negaciones.some(n =>
                    texto2.includes(n)
                );

                if (
                    compartenPalabras.length >= 3 &&
                    contieneNegacion1 !== contieneNegacion2
                ) {
                    contradicciones.push({
                        conocimiento1: primero,
                        conocimiento2: segundo,
                        tipo: "posible_contradiccion",
                        explicacion:
                            "Dos conocimientos del mismo tema contienen afirmaciones similares, pero uno incluye una negación.",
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
    }
};

function detectarContradicciones() {
    return ROX_CONTRADICCIONES.detectar();
}
