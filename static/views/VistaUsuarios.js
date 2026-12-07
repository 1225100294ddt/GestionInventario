class VistaUsuarios {
    constructor() {
        this.tblBody = document.getElementById('tblUsuarios');
        this.usuarioSeleccionadoId = null;
    }

    renderizarTabla(usuarios) {
        if (!this.tblBody) return;
        if (usuarios.length === 0) {
            this.tblBody.innerHTML = `<tr><td colspan="5" class="text-center text-secondary">No hay usuarios registrados.</td></tr>`;
            return;
        }

        this.tblBody.innerHTML = usuarios.map(u => `
            <tr style="cursor: pointer;" class="${this.usuarioSeleccionadoId === u.id ? 'table-primary text-dark' : ''}" onclick="controladorUsr.seleccionar(${u.id})">
                <td>${u.id}</td>
                <td>${u.nombre}</td>
                <td>${u.usuario}</td>
                <td>${u.rol}</td>
                <td>${u.estado}</td>
            </tr>
        `).join('');
    }
}