import getpass
from werkzeug.security import generate_password_hash
from db import conectar

print("Crear cuenta de administrador inicial")
nombre = input("Nombre: ").strip()
usuario = input("Usuario: ").strip()
password = getpass.getpass("Contraseña: ")
if not nombre or not usuario or len(password) < 8:
    raise SystemExit("Completa los datos y usa una contraseña de al menos 8 caracteres.")
with conectar() as cn:
    cur = cn.cursor()
    cur.execute(
        """INSERT INTO Usuarios (Nombre, Usuario, PasswordHash, Rol, Estado)
           VALUES (%s, %s, %s, 'Administrador', 'Activo')
           ON CONFLICT (Usuario) DO NOTHING""",
        (nombre, usuario, generate_password_hash(password))
    )
    if cur.rowcount:
        print("Administrador creado.")
    else:
        print("Ese usuario ya existe; no se modificó.")
    cur.close()
