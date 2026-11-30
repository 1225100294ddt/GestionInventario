class ModeloUsuarios {
    constructor() {
        this.usuarios = JSON.parse(localStorage.getItem('arr_usuarios')) || [];
    }

    obtenerUsuarios() {
        return this.usuarios;
    }

    cambiarRol(id, nuevoRol) {
        const u = this.usuarios.find(x => x.id === id);
        if (u) {
            u.rol = nuevoRol;
            this.guardar();
        }
    }

    cambiarEstado(id) {
        const u = this.usuarios.find(x => x.id === id);
        if (u) {
            u.estado = u.estado === 'Activo' ? 'Inactivo' : 'Activo';
            this.guardar();
        }
    }

    eliminarUsuario(id) {
        this.usuarios = this.usuarios.filter(x => x.id !== id);
        this.guardar();
    }

    guardar() {
        localStorage.setItem('arr_usuarios', JSON.stringify(this.usuarios));
    }
}