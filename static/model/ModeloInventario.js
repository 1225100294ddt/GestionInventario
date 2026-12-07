class ModeloInventario {
    constructor() {
        this.equipos = JSON.parse(localStorage.getItem('arr_equipos')) || [];
    }

    obtenerEquipos() {
        return this.equipos;
    }

    agregarEquipo(equipo) {
        this.equipos.push(equipo);
        this.guardar();
    }

    modificarEquipo(codigo, datosNuevos) {
        const idx = this.equipos.findIndex(e => e.codigo === codigo);
        if (idx !== -1) {
            this.equipos[idx] = { ...this.equipos[idx], ...datosNuevos };
            this.guardar();
        }
    }

    eliminarEquipo(codigo) {
        this.equipos = this.equipos.filter(e => e.codigo !== codigo);
        this.guardar();
    }

    guardar() {
        localStorage.setItem('arr_equipos', JSON.stringify(this.equipos));
    }
}