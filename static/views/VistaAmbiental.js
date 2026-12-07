class VistaAmbiental {
    constructor() {
        this.kCod = document.getElementById('kCod');
        this.kNom = document.getElementById('kNom');
        this.kAcc = document.getElementById('kAcc');
        this.kKg = document.getElementById('kKg');
        this.kObs = document.getElementById('kObs');
        this.tblBody = document.getElementById('tblKardex');
    }

    obtenerFormulario() {
        return {
            codigo: this.kCod.value.trim(),
            nombre: this.kNom.value.trim(),
            accion: this.kAcc.value,
            kg: this.kKg.value,
            obs: this.kObs.value.trim(),
            consumible: 'No'
        };
    }

    renderizarTabla(kardex) {
        if (!this.tblBody) return;
        if (kardex.length === 0) {
            this.tblBody.innerHTML = `<tr><td colspan="8" class="text-center text-secondary">No hay movimientos ambientales.</td></tr>`;
            return;
        }

        this.tblBody.innerHTML = kardex.map(k => `
            <tr>
                <td>${k.id}</td>
                <td>${k.codigo}</td>
                <td>${k.nombre}</td>
                <td>${k.accion}</td>
                <td>${k.kg}</td>
                <td>${k.obs}</td>
                <td>${k.fecha}</td>
                <td>${k.consumible}</td>
            </tr>
        `).join('');
    }

    limpiar() {
        this.kCod.value = '';
        this.kNom.value = '';
        this.kKg.value = 0;
        this.kObs.value = '';
    }
}