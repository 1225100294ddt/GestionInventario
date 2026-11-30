class ModeloAmbiental {
    constructor() {
        this.kardex = JSON.parse(localStorage.getItem('arr_kardex')) || [];
    }

    obtenerKardex() {
        return this.kardex;
    }

    agregarMovimiento(movimiento) {
        movimiento.id = this.kardex.length + 1;
        movimiento.fecha = new Date().toISOString().split('T')[0];
        this.kardex.push(movimiento);
        this.guardar();
    }

    guardar() {
        localStorage.setItem('arr_kardex', JSON.stringify(this.kardex));
    }
}