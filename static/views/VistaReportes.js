class VistaReportes {
    constructor() {
        this.tblBody = document.getElementById('tblReportes');
    }

    renderizarTabla(reportes) {
        if (!this.tblBody) return;
        if (reportes.length === 0) {
            this.tblBody.innerHTML = `<tr><td colspan="6" class="text-center text-secondary">No hay registros de actividad.</td></tr>`;
            return;
        }

        this.tblBody.innerHTML = reportes.map(r => `
            <tr>
                <td>${r.id}</td>
                <td>${r.detalle}</td>
                <td>${r.fecha}</td>
                <td>${r.hora}</td>
                <td class="text-success">${r.condicion}</td>
                <td>${r.responsable}</td>
            </tr>
        `).join('');
    }
}