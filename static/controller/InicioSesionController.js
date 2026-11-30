document.addEventListener('DOMContentLoaded', () => {
 const btn=document.getElementById('btnIniciarSesion');
 document.getElementById('btnIrRegistro')?.addEventListener('click',()=>location.href='/registro.html');
 document.getElementById('linkOlvide')?.addEventListener('click',e=>{e.preventDefault();document.getElementById('msgOlvido').style.display='block';});
 btn?.addEventListener('click',async()=>{
  const usuario=document.getElementById('txtUsuario').value.trim();
  const password=document.getElementById('txtPassword').value;
  if(!usuario||!password)return alert('Ingrese usuario y contraseña.');
  try{const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({usuario,password})});const d=await r.json();if(!r.ok)throw Error(d.error);sessionStorage.setItem('usuarioSesion',JSON.stringify(d.usuario));location.href='/inicio.html';}catch(e){alert(e.message);}
 });
});
