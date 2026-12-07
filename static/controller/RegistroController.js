document.addEventListener('DOMContentLoaded',()=>{
 const $=id=>document.getElementById(id);
 $('btnRegistrar')?.addEventListener('click',async()=>{
  const nombre=[$('regNombre').value.trim(),$('regApellidos').value.trim()].filter(Boolean).join(' ');
  const usuario=$('regUsuario').value.trim(),password=$('regPass').value,confirmar=$('regConfirm').value;
  if(!nombre||!usuario||!password)return alert('Por favor complete los campos obligatorios.');
  if(password!==confirmar)return alert('Las contraseñas no coinciden.');
  try{const r=await fetch('/api/usuarios',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre,usuario,password})});const d=await r.json();if(!r.ok)throw Error(d.error);alert(d.mensaje);location.href='/';}catch(e){alert(e.message);}
 });
 $('btnLimpiar')?.addEventListener('click',()=>document.querySelectorAll('input').forEach(i=>i.value=''));
 $('btnCancelar')?.addEventListener('click',()=>location.href='/');
});
