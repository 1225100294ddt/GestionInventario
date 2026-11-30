class ModeloAutenticacion {
    constructor() {
        this.usuarios = JSON.parse(localStorage.getItem('arr_usuarios')) || [];
    }

    registrarUsuario(usuario) {
        this.usuarios.push(usuario);
        this.guardar();
    }

    validarLogin(usr, pass) {
        return this.usuarios.find(u => u.usuario === usr && u.pass === pass);
    }

    guardar() {
        localStorage.setItem('arr_usuarios', JSON.stringify(this.usuarios));
    }
}