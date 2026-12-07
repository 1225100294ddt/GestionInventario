class VistaInventario {
    constructor() {
        this.txtCodigo = document.getElementById('txtCodigo');
        this.txtNombre = document.getElementById('txtNombre');
        this.cbCategoria = document.getElementById('cbCategoria');
        this.spCantidad = document.getElementById('spCantidad');
        this.cbEstado = document.getElementById('cbEstado');
        this.tblBody = document.getElementById('tblInventario');
    }

    obtenerFormulario() {
        return {
            codigo: this.txtCodigo.value.trim(),
            nombre: this.txtNombre.value.trim(),
            categoria: this.cbCategoria.value,
            cantidad: parseInt(this.spCantidad.value) || 0,
            estado: this.cbEstado.value
        };
    }

    cargarEnFormulario(e) {
        this.txtCodigo.value = e.codigo;
        this.txtNombre.value = e.nombre;
        this.cbCategoria.value = e.categoria;
        this.spCantidad.value = e.cantidad;
        this.cbEstado.value = e.estado;
    }

    renderizarTabla(equipos) {
        if (!this.tblBody) return;
        if (equipos.length === 0) {
            this.tblBody.innerHTML = `<tr><td colspan="5" class="text-center text-secondary">No hay equipos registrados.</td></tr>`;
            return;
        }

        this.tblBody.innerHTML = equipos.map(e => `
            <tr style="cursor: pointer;" onclick="controladorInv.seleccionar('${e.codigo}')">
                <td>${e.codigo}</td>
                <td>${e.nombre}</td>
                <td>${e.categoria}</td>
                <td>${e.cantidad}</td>
                <td>${e.estado}</td>
            </tr>
        `).join('');
    }

    limpiar() {
        this.txtCodigo.value = '';
        this.txtNombre.value = '';
        this.spCantidad.value = 1;
    }
}