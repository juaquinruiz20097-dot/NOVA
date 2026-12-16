
const ROX_VERIFICACION = {
    version: "1.0.0",

    obtenerPendientes() {
        return obtenerRelaciones().filter(relacion =>
            relacion.origen === "inferencia" &&
            relacion.verificada !== true
        );
    },

    obtenerVerificadas() {
        return obtenerRelaciones().filter(relacion =>
            relacion.verificada === true
        );
    },

    obtenerAprendidas() {
        return obtenerRelaciones().filter(relacion =>
            relacion.origen !== "inferencia"
        );
    },

    verificar(id, confirmado = false) {
        if (confirmado !== true) {
            return {
                estado: "requiere_confirmacion",
                mensaje: "La relación debe comprobarse antes de verificarla."
            };
        }

        const relaciones = obtenerRelaciones();

        const relacion = relaciones.find(item =>
            item.id === id
        );

        if (!relacion) {
            return {
                estado: "no_encontrada"
            };
        }

        relacion.verificada = true;
        relacion.fechaVerificacion = new Date().toISOString();

        localStorage.setItem(
            CLAVE_RELACIONES,
            JSON.stringify(relaciones)
        );

        return {
            estado: "verificada",
            relacion
        };
    },

    estadisticas() {
        return {
            aprendidas: this.obtenerAprendidas().length,
            pendientes: this.obtenerPendientes().length,
            verificadas: this.obtenerVerificadas().length,
            total: obtenerRelaciones().length
        };
    }
};

function consultarVerificacion() {
    return ROX_VERIFICACION.estadisticas();
}

function obtenerRelacionesPendientes() {
    return ROX_VERIFICACION.obtenerPendientes();
}

function verificarRelacion(id, confirmado) {
    return ROX_VERIFICACION.verificar(id, confirmado);
}
