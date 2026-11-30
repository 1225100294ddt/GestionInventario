let controladorUsr;
class UsuarioController{
 constructor(vista){this.vista=vista;this.usuarios=[];this.inicializar();}
 async cargar(){try{const r=await fetch('/api/usuarios'),d=await r.json();if(!r.ok)throw Error(d.error);this.usuarios=d;this.vista.renderizarTabla(d);}catch(e){alert('Error al cargar usuarios: '+e.message);}}
 inicializar(){this.cargar();document.getElementById('btnHacerSuper')?.addEventListener('click',()=>this.actualizar('rol','Administrador'));document.getElementById('btnQuitarSuper')?.addEventListener('click',()=>this.actualizar('rol','Usuario'));document.getElementById('btnCambiarEst')?.addEventListener('click',()=>this.actualizar('estado'));document.getElementById('btnEliminarUsr')?.addEventListener('click',()=>this.eliminar());document.getElementById('btnBuscarUsr')?.addEventListener('click',()=>{const q=document.getElementById('uBuscar').value.toLowerCase();this.vista.renderizarTabla(this.usuarios.filter(u=>u.nombre.toLowerCase().includes(q)||u.usuario.toLowerCase().includes(q)));});}
 async actualizar(accion,rol){if(!this.vista.usuarioSeleccionadoId)return alert('Seleccione un usuario.');try{const r=await fetch(`/api/usuarios/${this.vista.usuarioSeleccionadoId}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({accion,rol})}),d=await r.json();if(!r.ok)throw Error(d.error);await this.cargar();}catch(e){alert(e.message);}}
 async eliminar(){const id=this.vista.usuarioSeleccionadoId;if(!id)return alert('Seleccione un usuario.');if(!confirm('¿Eliminar este usuario?'))return;try{const r=await fetch(`/api/usuarios/${id}`,{method:'DELETE'}),d=await r.json();if(!r.ok)throw Error(d.error);this.vista.usuarioSeleccionadoId=null;await this.cargar();}catch(e){alert(e.message);}}
 seleccionar(id){this.vista.usuarioSeleccionadoId=id;this.vista.renderizarTabla(this.usuarios);}
}
document.addEventListener('DOMContentLoaded',()=>controladorUsr=new UsuarioController(new VistaUsuarios()));
