class VistaAutenticacion {
    constructor() {
        this.txtUsuario = document.getElementById('txtUsuario');
        this.txtPassword = document.getElementById('txtPassword');
    }

    obtenerCredenciales() {
        return {
            usuario: this.txtUsuario.value.trim(),
            password: this.txtPassword.value.trim()
        };
    }
}