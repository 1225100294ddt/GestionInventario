let controladorInv;

class InventarioController {
    constructor(modelo, modeloReportes, vista) {
        this.modelo = modelo;
        this.modeloReportes = modeloReportes;
        this.vista = vista;
        this.equipos = [];
        this.inicializar();
    }

    async inicializar() {
        await this.cargarInventario();

        document.getElementById('btnAgregar')?.addEventListener('click', async () => {
            const datos = this.vista.obtenerFormulario();
            if (!datos.codigo || !datos.nombre) return alert('Llene Código y Nombre.');

            try {
                const respuesta = await fetch('/api/inventario', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(datos)
                });
                const resultado = await respuesta.json();
                if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo registrar.');

                alert(resultado.mensaje);
                await this.cargarInventario();
                this.vista.limpiar();
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });

        document.getElementById('btnModificar')?.addEventListener('click', async () => {
            const datos = this.vista.obtenerFormulario();
            if (!datos.codigo) return alert('Seleccione un equipo.');

            try {
                const respuesta = await fetch(`/api/inventario/${encodeURIComponent(datos.codigo)}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(datos)
                });
                const resultado = await respuesta.json();
                if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo modificar.');
                alert(resultado.mensaje);
                await this.cargarInventario();
                this.vista.limpiar();
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });

        document.getElementById('btnEliminar')?.addEventListener('click', async () => {
            const datos = this.vista.obtenerFormulario();
            if (!datos.codigo) return alert('Ingrese un código.');
            if (!confirm(`¿Desea eliminar el material ${datos.codigo}?`)) return;

            try {
                const respuesta = await fetch(`/api/inventario/${encodeURIComponent(datos.codigo)}`, {
                    method: 'DELETE'
                });
                const resultado = await respuesta.json();
                if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo eliminar.');
                alert(resultado.mensaje);
                await this.cargarInventario();
                this.vista.limpiar();
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });

        document.getElementById('btnLimpiar')?.addEventListener('click', () => this.vista.limpiar());
    }

    async cargarInventario() {
        try {
            const respuesta = await fetch('/api/inventario');
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(datos.error || 'No se pudo consultar la base de datos.');
            this.equipos = datos;
            this.vista.renderizarTabla(this.equipos);
        } catch (error) {
            alert('No se pudo conectar con la base de datos: ' + error.message);
        }
    }

    seleccionar(codigo) {
        const equipo = this.equipos.find(e => e.codigo === codigo);
        if (equipo) this.vista.cargarEnFormulario(equipo);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    controladorInv = new InventarioController(
        new ModeloInventario(),
        null,
        new VistaInventario()
    );
});
