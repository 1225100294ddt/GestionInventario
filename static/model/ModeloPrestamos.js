class ModeloPrestamos {
    constructor() {
        this.prestamos = JSON.parse(localStorage.getItem('arr_prestamos')) || [];
    }

    obtenerPrestamos() {
        return this.prestamos;
    }

    agregarPrestamo(prestamo) {
        this.prestamos.push(prestamo);
        this.guardar();
    }

    modificarPrestamo(id, nuevosDatos) {
        const idx = this.prestamos.findIndex(p => p.id === id);
        if (idx !== -1) {
            this.prestamos[idx] = { ...this.prestamos[idx], ...nuevosDatos };
            this.guardar();
        }
    }

    eliminarPrestamo(id) {
        this.prestamos = this.prestamos.filter(p => p.id !== id);
        this.guardar();
    }

    guardar() {
        localStorage.setItem('arr_prestamos', JSON.stringify(this.prestamos));
    }
}