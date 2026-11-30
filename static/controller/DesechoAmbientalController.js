document.addEventListener('DOMContentLoaded',()=>{
 const vista=new VistaAmbiental();let equipos=[];
 async function cargar(){try{const r=await fetch('/api/ambiental'),d=await r.json();if(!r.ok)throw Error(d.error);vista.renderizarTabla(d);}catch(e){alert('Error al cargar kardex: '+e.message);}}
 document.getElementById('btnBuscarEq')?.addEventListener('click',async()=>{const cod=vista.kCod.value.trim();try{const r=await fetch('/api/inventario'),d=await r.json();if(!r.ok)throw Error(d.error);equipos=d;const eq=equipos.find(x=>x.codigo===cod);if(eq)vista.kNom.value=eq.nombre;else alert('Equipo no encontrado en inventario.');}catch(e){alert(e.message);}});
 document.getElementById('btnRegKardex')?.addEventListener('click',async()=>{const d=vista.obtenerFormulario();if(!d.codigo)return alert('Ingrese y busque un equipo.');try{const r=await fetch('/api/ambiental',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}),x=await r.json();if(!r.ok)throw Error(x.error);alert(x.mensaje);await cargar();vista.limpiar();}catch(e){alert(e.message);}});
 cargar();
});
