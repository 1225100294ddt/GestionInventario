class ModeloReportes {
    constructor() {
        this.reportes = JSON.parse(localStorage.getItem('arr_reportes')) || [];
    }

    obtenerReportes() {
        return this.reportes;
    }

    registrarActividad(idRef, detalle, condicion, responsable) {
        const ahora = new Date();
        this.reportes.push({
            id: idRef,
            detalle: detalle,
            fecha: ahora.toISOString().split('T')[0],
            hora: ahora.toTimeString().split(' ')[0],
            condicion: condicion,
            responsable: responsable || 'Admin'
        });
        this.guardar();
    }

    guardar() {
        localStorage.setItem('arr_reportes', JSON.stringify(this.reportes));
    }
}