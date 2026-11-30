from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from db import conectar
from werkzeug.security import generate_password_hash, check_password_hash
import os
import psycopg2
from datetime import timedelta

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "cambia-esta-clave-en-produccion")
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=(os.environ.get("RENDER", "").lower() == "true" or bool(os.environ.get("RENDER_SERVICE_ID"))),
    PERMANENT_SESSION_LIFETIME=timedelta(hours=8),
)

@app.before_request
def proteger_api():
    if not request.path.startswith("/api/"):
        return None
    if request.path == "/api/login":
        return None
    if request.path == "/api/usuarios" and request.method == "POST":
        return None
    if not session.get("usuario"):
        return jsonify(error="Inicia sesión para continuar."), 401
    if request.path.startswith("/api/usuarios") and session.get("usuario", {}).get("rol") != "Administrador":
        return jsonify(error="No tienes permisos para administrar usuarios."), 403
    return None

@app.route('/')
def login(): return render_template('index.html')

@app.route('/salir')
def salir():
    session.clear()
    return redirect(url_for('login'))

@app.route('/<pagina>.html')
def paginas(pagina):
    permitidas = {'registro','inicio','inventario','prestamos','reportes','ambiental','usuarios'}
    if pagina not in permitidas:
        return jsonify({"error":"Página no encontrada"}), 404
    if pagina != 'registro' and not session.get('usuario'):
        return redirect(url_for('login'))
    if pagina == 'usuarios' and session.get('usuario', {}).get('rol') != 'Administrador':
        return redirect(url_for('paginas', pagina='inicio'))
    return render_template(f'{pagina}.html')

def error_db(error):
    app.logger.exception("Error de base de datos: %s", error)
    return jsonify({"error": "No se pudo completar la operación. Revisa la conexión con la base de datos."}), 500

def registrar_actividad(cursor, referencia, detalle, condicion, responsable='Admin'):
    cursor.execute("""
        INSERT INTO Reportes (Referencia, Detalle, Fecha, Hora, Condicion, Responsable)
        VALUES (%s, %s, CURRENT_DATE, LOCALTIME(0), %s, %s)
    """, str(referencia), detalle, str(condicion or ''), str(responsable or 'Admin'))

# INVENTARIO
@app.route('/api/inventario', methods=['GET','POST'])
def api_inventario():
    if request.method == 'GET':
        try:
            with conectar() as cn:
                cur=cn.cursor()
                cur.execute("SELECT ID_Material, Nombre_Material, Categoria, Cantidad, Estado FROM Inventario ORDER BY ID_Material")
                return jsonify([{"codigo":str(r[0]).strip(),"nombre":str(r[1]).strip(),"categoria":str(r[2]).strip(),"cantidad":int(r[3]),"estado":str(r[4]).strip()} for r in cur.fetchall()])
        except Exception as e: return error_db(e)
    d=request.get_json(silent=True) or {}
    if not all(str(d.get(k,'')).strip() for k in ('codigo','nombre','categoria','estado')): return jsonify(error="Completa todos los campos."),400
    try:
        cantidad=int(d.get('cantidad',0))
        if cantidad < 0: return jsonify(error="La cantidad no puede ser negativa."),400
        with conectar() as cn:
            cur=cn.cursor()
            cur.execute("INSERT INTO Inventario (ID_Material,Nombre_Material,Categoria,Cantidad,Estado) VALUES (%s,%s,%s,%s,%s)",d['codigo'].strip(),d['nombre'].strip(),d['categoria'].strip(),cantidad,d['estado'].strip())
            registrar_actividad(cur,d['codigo'],f"Alta de material: {d['nombre']}",d['estado'])
            cn.commit()
        return jsonify(mensaje="Material registrado correctamente."),201
    except psycopg2.IntegrityError: return jsonify(error="Ese código ya existe en el inventario."),409
    except Exception as e: return error_db(e)

@app.route('/api/inventario/<codigo>', methods=['PUT','DELETE'])
def api_inventario_item(codigo):
    try:
        with conectar() as cn:
            cur=cn.cursor()
            if request.method=='PUT':
                d=request.get_json(silent=True) or {}
                cantidad=int(d.get('cantidad',0))
                if cantidad<0: return jsonify(error="La cantidad no puede ser negativa."),400
                cur.execute("UPDATE Inventario SET Nombre_Material=%s,Categoria=%s,Cantidad=%s,Estado=%s WHERE RTRIM(ID_Material)=%s",d.get('nombre','').strip(),d.get('categoria','').strip(),cantidad,d.get('estado','').strip(),codigo.strip())
                if cur.rowcount==0: return jsonify(error="No se encontró el material."),404
                registrar_actividad(cur,codigo,f"Modificación de material: {d.get('nombre','')}",d.get('estado'))
                msg="Material modificado correctamente."
            else:
                cur.execute("SELECT Nombre_Material FROM Inventario WHERE RTRIM(ID_Material)=%s",codigo.strip())
                row=cur.fetchone()
                if not row: return jsonify(error="No se encontró el material."),404
                cur.execute("DELETE FROM Inventario WHERE RTRIM(ID_Material)=%s",codigo.strip())
                registrar_actividad(cur,codigo,f"Baja de material: {row[0]}", "Eliminado")
                msg="Material eliminado correctamente."
            cn.commit()
        return jsonify(mensaje=msg)
    except Exception as e: return error_db(e)

# USUARIOS / AUTENTICACION
@app.route('/api/usuarios', methods=['GET','POST'])
def api_usuarios():
    try:
        with conectar() as cn:
            cur=cn.cursor()
            if request.method=='GET':
                cur.execute("SELECT ID_Usuario, Nombre, Usuario, Rol, Estado FROM Usuarios ORDER BY ID_Usuario")
                return jsonify([{"id":int(r[0]),"nombre":r[1],"usuario":r[2],"rol":r[3],"estado":r[4]} for r in cur.fetchall()])
            d=request.get_json(silent=True) or {}
            nombre=str(d.get('nombre','')).strip(); usuario=str(d.get('usuario','')).strip(); password=str(d.get('password',d.get('pass','')))
            rol='Usuario'
            if not nombre or not usuario or not password: return jsonify(error="Completa nombre, usuario y contraseña."),400
            if len(password) < 8: return jsonify(error="La contraseña debe tener al menos 8 caracteres."),400
            cur.execute("INSERT INTO Usuarios (Nombre,Usuario,PasswordHash,Rol,Estado) VALUES (%s,%s,%s,%s,%s)",nombre,usuario,generate_password_hash(password),rol,'Activo')
            registrar_actividad(cur,usuario,f"Registro de usuario: {usuario}",'Activo',usuario)
            cn.commit()
        return jsonify(mensaje="Usuario registrado correctamente."),201
    except psycopg2.IntegrityError: return jsonify(error="Ese nombre de usuario ya está registrado."),409
    except Exception as e: return error_db(e)

@app.route('/api/login', methods=['POST'])
def api_login():
    d=request.get_json(silent=True) or {}
    try:
        with conectar() as cn:
            cur=cn.cursor()
            cur.execute("SELECT ID_Usuario,Nombre,Usuario,PasswordHash,Rol,Estado FROM Usuarios WHERE Usuario=%s",str(d.get('usuario','')).strip())
            r=cur.fetchone()
        if not r or r[5] != 'Activo' or not check_password_hash(r[3],str(d.get('password',''))):
            return jsonify(error="Usuario o contraseña incorrectos, o cuenta inactiva."),401
        usuario_sesion={"id":int(r[0]),"nombre":r[1],"usuario":r[2],"rol":r[4]}
        session["usuario"] = usuario_sesion
        session.permanent = True
        return jsonify(mensaje="Bienvenido",usuario=usuario_sesion)
    except Exception as e: return error_db(e)

@app.route('/api/usuarios/<int:uid>', methods=['PUT','DELETE'])
def api_usuario_item(uid):
    d=request.get_json(silent=True) or {}
    try:
        with conectar() as cn:
            cur=cn.cursor()
            if request.method=='DELETE':
                cur.execute("SELECT Usuario FROM Usuarios WHERE ID_Usuario=%s",uid); r=cur.fetchone()
                if not r: return jsonify(error="Usuario no encontrado."),404
                cur.execute("DELETE FROM Usuarios WHERE ID_Usuario=%s",uid)
                registrar_actividad(cur,r[0],f"Eliminación de usuario: {r[0]}","Eliminado")
            else:
                if d.get('accion')=='rol':
                    cur.execute("UPDATE Usuarios SET Rol=%s WHERE ID_Usuario=%s",d.get('rol','Usuario'),uid)
                elif d.get('accion')=='estado':
                    cur.execute("UPDATE Usuarios SET Estado=CASE WHEN Estado='Activo' THEN 'Inactivo' ELSE 'Activo' END WHERE ID_Usuario=%s",uid)
                else: return jsonify(error="Acción no válida."),400
                cur.execute("SELECT Usuario,Rol,Estado FROM Usuarios WHERE ID_Usuario=%s",uid); r=cur.fetchone()
                if not r: return jsonify(error="Usuario no encontrado."),404
                registrar_actividad(cur,r[0],f"Actualización de usuario: {r[0]}",f"{r[1]} / {r[2]}")
            cn.commit()
        return jsonify(mensaje="Usuario actualizado correctamente.")
    except Exception as e: return error_db(e)

# PRESTAMOS
@app.route('/api/prestamos', methods=['GET','POST'])
def api_prestamos():
    try:
        with conectar() as cn:
            cur=cn.cursor()
            if request.method=='GET':
                cur.execute("SELECT ID_Prestamo,Equipo,Solicitante,Fecha_Salida,Fecha_Devolucion,Estado,Condicion,Cantidad FROM Prestamos ORDER BY Fecha_Salida DESC, ID_Prestamo")
                return jsonify([{"id":str(r[0]),"equipo":r[1],"solicitante":r[2],"salida":r[3].isoformat() if r[3] else "","devolucion":r[4].isoformat() if r[4] else "","estado":r[5],"condicion":r[6],"cantidad":int(r[7])} for r in cur.fetchall()])
            d=request.get_json(silent=True) or {}
            if not d.get('id') or not d.get('equipo'): return jsonify(error="Llene ID Préstamo y Equipo."),400
            cur.execute("INSERT INTO Prestamos (ID_Prestamo,Equipo,Solicitante,Fecha_Salida,Fecha_Devolucion,Estado,Condicion,Cantidad) VALUES (%s,%s,%s,%s,%s,%s,%s,%s)",str(d['id']),d.get('equipo',''),d.get('solicitante',''),d.get('salida') or None,d.get('devolucion') or None,d.get('estado','Activo'),d.get('condicion',''),int(d.get('cantidad',1)))
            registrar_actividad(cur,d['id'],f"Préstamo de equipo {d.get('equipo')}",d.get('estado'),d.get('solicitante'))
            cn.commit()
        return jsonify(mensaje="Préstamo registrado correctamente."),201
    except psycopg2.IntegrityError: return jsonify(error="Ya existe ese ID de préstamo."),409
    except Exception as e: return error_db(e)

@app.route('/api/prestamos/<pid>', methods=['PUT','DELETE'])
def api_prestamo_item(pid):
    try:
        with conectar() as cn:
            cur=cn.cursor()
            if request.method=='PUT':
                d=request.get_json(silent=True) or {}
                cur.execute("UPDATE Prestamos SET Equipo=%s,Solicitante=%s,Fecha_Salida=%s,Fecha_Devolucion=%s,Estado=%s,Condicion=%s,Cantidad=%s WHERE ID_Prestamo=%s",d.get('equipo',''),d.get('solicitante',''),d.get('salida') or None,d.get('devolucion') or None,d.get('estado',''),d.get('condicion',''),int(d.get('cantidad',1)),pid)
                if cur.rowcount==0: return jsonify(error="Préstamo no encontrado."),404
                registrar_actividad(cur,pid,"Modificación de préstamo",d.get('estado'),d.get('solicitante'))
                msg="Préstamo modificado correctamente."
            else:
                cur.execute("DELETE FROM Prestamos WHERE ID_Prestamo=%s",pid)
                if cur.rowcount==0: return jsonify(error="Préstamo no encontrado."),404
                registrar_actividad(cur,pid,"Eliminación de préstamo","Eliminado")
                msg="Préstamo eliminado correctamente."
            cn.commit()
        return jsonify(mensaje=msg)
    except Exception as e: return error_db(e)

# KARDEX AMBIENTAL
@app.route('/api/ambiental', methods=['GET','POST'])
def api_ambiental():
    try:
        with conectar() as cn:
            cur=cn.cursor()
            if request.method=='GET':
                cur.execute("SELECT ID_Movimiento,Codigo,Nombre,Accion,CantidadKg,Observaciones,Fecha,Consumible FROM KardexAmbiental ORDER BY ID_Movimiento DESC")
                return jsonify([{"id":int(r[0]),"codigo":r[1],"nombre":r[2],"accion":r[3],"kg":float(r[4]),"obs":r[5] or "","fecha":r[6].isoformat(),"consumible":r[7]} for r in cur.fetchall()])
            d=request.get_json(silent=True) or {}
            if not d.get('codigo'): return jsonify(error="Ingrese y busque un equipo."),400
            cur.execute("INSERT INTO KardexAmbiental (Codigo,Nombre,Accion,CantidadKg,Observaciones,Fecha,Consumible) VALUES (%s,%s,%s,%s,%s,CURRENT_DATE,%s)",d['codigo'],d.get('nombre',''),d.get('accion',''),float(d.get('kg',0)),d.get('obs',''),d.get('consumible','No'))
            cur.execute("SELECT LASTVAL()"); mid=int(cur.fetchone()[0])
            registrar_actividad(cur,mid,f"Movimiento ambiental: {d.get('accion')} - {d.get('nombre')}",d.get('accion'))
            cn.commit()
        return jsonify(mensaje="Movimiento ambiental registrado.",id=mid),201
    except Exception as e: return error_db(e)

@app.route('/api/reportes', methods=['GET'])
def api_reportes():
    try:
        with conectar() as cn:
            cur=cn.cursor()
            cur.execute("SELECT ID_Reporte,Referencia,Detalle,Fecha,Hora,Condicion,Responsable FROM Reportes ORDER BY ID_Reporte DESC")
            return jsonify([{"id":str(r[1]),"detalle":r[2],"fecha":r[3].isoformat(),"hora":str(r[4]),"condicion":r[5],"responsable":r[6]} for r in cur.fetchall()])
    except Exception as e: return error_db(e)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)), debug=False)
