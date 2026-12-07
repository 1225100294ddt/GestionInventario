let controladorPres;
class PrestamosController{
 constructor(vista){this.vista=vista;this.prestamos=[];this.inicializar();}
 async inicializar(){await this.cargar();
 document.getElementById('btnRegPrestamo')?.addEventListener('click',()=>this.guardar('POST'));
 document.getElementById('btnModPrestamo')?.addEventListener('click',()=>this.guardar('PUT'));
 document.getElementById('btnElimPrestamo')?.addEventListener('click',()=>this.eliminar());
 document.getElementById('btnLimpPrestamo')?.addEventListener('click',()=>this.vista.limpiar());}
 async cargar(){try{const r=await fetch('/api/prestamos'),d=await r.json();if(!r.ok)throw Error(d.error);this.prestamos=d;this.vista.renderizarTabla(d);}catch(e){alert('Error al cargar préstamos: '+e.message);}}
 async guardar(metodo){const d=this.vista.obtenerFormulario();if(!d.id||!d.equipo)return alert('Llene ID Préstamo y Equipo.');try{const r=await fetch(metodo==='POST'?'/api/prestamos':`/api/prestamos/${encodeURIComponent(d.id)}`,{method:metodo,headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});const x=await r.json();if(!r.ok)throw Error(x.error);alert(x.mensaje);await this.cargar();this.vista.limpiar();}catch(e){alert(e.message);}}
 async eliminar(){const d=this.vista.obtenerFormulario();if(!d.id)return alert('Ingrese un ID.');if(!confirm('¿Eliminar el préstamo '+d.id+'?'))return;try{const r=await fetch(`/api/prestamos/${encodeURIComponent(d.id)}`,{method:'DELETE'}),x=await r.json();if(!r.ok)throw Error(x.error);alert(x.mensaje);await this.cargar();this.vista.limpiar();}catch(e){alert(e.message);}}
 seleccionar(id){const p=this.prestamos.find(x=>String(x.id)===String(id));if(p)this.vista.cargarFormulario(p);}
}
document.addEventListener('DOMContentLoaded',()=>controladorPres=new PrestamosController(new VistaPrestamos()));
