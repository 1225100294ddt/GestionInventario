import os
import psycopg2
from psycopg2.extensions import connection as PgConnection

class CursorAdapter:
    """Adapta los parámetros posicionales de las consultas al formato de psycopg2."""
    def __init__(self, cursor):
        self._cursor = cursor

    def execute(self, query, *params):
        if len(params) == 1 and isinstance(params[0], (tuple, list)):
            values = tuple(params[0])
        elif params:
            values = tuple(params)
        else:
            values = None
        return self._cursor.execute(query, values)

    def __getattr__(self, name):
        return getattr(self._cursor, name)

class NeonConnection(PgConnection):
    def cursor(self, *args, **kwargs):
        return CursorAdapter(super().cursor(*args, **kwargs))

    def __exit__(self, exc_type, exc, traceback):
        try:
            return super().__exit__(exc_type, exc, traceback)
        finally:
            self.close()

def conectar():
    """Conecta con PostgreSQL en Neon usando la variable DATABASE_URL."""
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise RuntimeError(
            "Falta configurar DATABASE_URL. Copia la cadena de conexión de Neon "
            "en las variables de entorno."
        )
    return psycopg2.connect(
        url,
        sslmode="require",
        connect_timeout=15,
        connection_factory=NeonConnection
    )
