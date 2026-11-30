class VistaPrestamos {
    constructor() {
        this.pId = document.getElementById('pId');
        this.pEq = document.getElementById('pEq');
        this.pSol = document.getElementById('pSol');
        this.pSal = document.getElementById('pSal');
        this.pDev = document.getElementById('pDev');
        this.pEst = document.getElementById('pEst');
        this.pCond = document.getElementById('pCond');
        this.pCant = document.getElementById('pCant');
        this.tblBody = document.getElementById('tblPrestamos');
    }

    obtenerFormulario() {
        return {
            id: this.pId.value.trim(),
            equipo: this.pEq.value.trim(),
            solicitante: this.pSol.value.trim(),
            salida: this.pSal.value,
            devolucion: this.pDev.value,
            estado: this.pEst.value,
            condicion: this.pCond.value,
            cantidad: this.pCant.value
        };
    }

    cargarFormulario(p) {
        this.pId.value = p.id;
        this.pEq.value = p.equipo;
        this.pSol.value = p.solicitante;
        this.pSal.value = p.salida;
        this.pDev.value = p.devolucion;
        this.pEst.value = p.estado;
        this.pCond.value = p.condicion;
        this.pCant.value = p.cantidad;
    }

    renderizarTabla(prestamos) {
        if (!this.tblBody) return;
        if (prestamos.length === 0) {
            this.tblBody.innerHTML = `<tr><td colspan="8" class="text-center text-secondary">No hay préstamos registrados.</td></tr>`;
            return;
        }

        this.tblBody.innerHTML = prestamos.map(p => `
            <tr style="cursor: pointer;" onclick="controladorPres.seleccionar('${p.id}')">
                <td>${p.id}</td>
                <td>${p.equipo}</td>
                <td>${p.solicitante}</td>
                <td>${p.salida}</td>
                <td>${p.devolucion}</td>
                <td>${p.estado}</td>
                <td>${p.condicion}</td>
                <td>${p.cantidad}</td>
            </tr>
        `).join('');
    }

    limpiar() {
        this.pId.value = '';
        this.pEq.value = '';
        this.pSol.value = '';
        this.pSal.value = '';
        this.pDev.value = '';
        this.pCant.value = 1;
    }
}