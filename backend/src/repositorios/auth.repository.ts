// PALABRAS CLAVE: usuarios | autenticacion | autenticación | inicio de sesion | inicio de sesión | login | registro | contraseñas | roles
// Registro de cuentas, credenciales y autenticación de usuarios.
// Repositorio: ejecuta consultas SQL y transforma los resultados de PostgreSQL.


import { pool } from "../config/database";

export interface UsuarioAuth {
  id: number;
  nombre: string;
  correo: string;
  password_hash: string;
  rol: RolUsuario;
  activo: boolean;
  carreraCodigo: string | null;
}

export type RolUsuario = "estudiante" | "profesor" | "admin";

export interface ProfesorDisponible {
  id: number;
  nombre: string;
  correo: string;
}

export interface NuevoEstudiante {
  nombre: string;
  correo: string;
  password: string;
  cedula: string;
  fechaNacimiento: string;
  fechaIngreso: string;
  nacionalidad: string;
  genero: string;
  carreraCodigo?: string | null;
}

// Columnas compartidas por las búsquedas y el alta. AS adapta el nombre de carrera al objeto TypeScript.
const columnasUsuario = `
  id, nombre, correo, password_hash, rol, activo,
  cedula, fecha_nacimiento, fecha_ingreso, nacionalidad, genero, carrera_codigo AS "carreraCodigo"
`;

// BUSCAR: usuarios | inicio de sesion | correo: busca una cuenta por correo normalizado.
export async function buscarUsuarioPorCorreo(
  correo: string
): Promise<UsuarioAuth | null> {
  // Compara el correo sin espacios en los extremos y en minúsculas.
  // $1 recibe el correo con la misma normalización desde TypeScript.
  const consulta = `
    SELECT ${columnasUsuario}
    FROM usuarios
    WHERE LOWER(BTRIM(correo)) = $1
    LIMIT 1
  `;

  const resultado = await pool.query<UsuarioAuth>(
    consulta,
    [correo.trim().toLowerCase()]
  );

  return resultado.rows[0] ?? null;
}

// BUSCAR: usuarios | identificador | cuenta activa: consulta una cuenta por su ID.
export async function buscarUsuarioPorId(id: number): Promise<UsuarioAuth | null> {
  const resultado = await pool.query<UsuarioAuth>(
    // Busca por la clave primaria $1. rows[0] es el usuario y, si falta, se devuelve null.
    `SELECT ${columnasUsuario} FROM usuarios WHERE id = $1 LIMIT 1`,
    [id]
  );

  return resultado.rows[0] ?? null;
}

// BUSCAR: usuarios | profesores | docentes: consulta cuentas activas con rol profesor.
export async function listarProfesoresActivos(): Promise<ProfesorDisponible[]> {
  const resultado = await pool.query<ProfesorDisponible>(
    // Filtra cuentas activas con rol de profesor y devuelve los datos para seleccionar un docente.
    `SELECT id, nombre, correo
     FROM usuarios
     WHERE rol = 'profesor' AND activo = TRUE
     ORDER BY nombre, id`
  );
  return resultado.rows;
}

// BUSCAR: usuarios | registro | estudiantes: crea una cuenta con rol estudiante.
export async function crearEstudiante(
  datos: Omit<NuevoEstudiante, "password">,
  passwordHash: string
): Promise<UsuarioAuth | null> {
  return insertarUsuario(datos, passwordHash, "estudiante");
}

// BUSCAR: usuarios | registro | profesores | estudiantes: crea una cuenta con el rol recibido.
export async function crearUsuarioAdministrado(
  datos: Omit<NuevoEstudiante, "password">,
  passwordHash: string,
  rol: "estudiante" | "profesor"
): Promise<UsuarioAuth | null> {
  return insertarUsuario(datos, passwordHash, rol);
}

// BUSCAR: usuarios | administradores | registro: crea una cuenta con rol admin.
export async function crearAdministrador(
  datos: Omit<NuevoEstudiante, "password">,
  passwordHash: string
): Promise<UsuarioAuth | null> {
  return insertarUsuario(datos, passwordHash, "admin");
}

// BUSCAR: usuarios | registro | SQL: inserta los datos y trata los conflictos de correo o cédula.
async function insertarUsuario(
  datos: Omit<NuevoEstudiante, "password">,
  passwordHash: string,
  rol: RolUsuario
): Promise<UsuarioAuth | null> {
  try {
    // Las tres altas comparten este INSERT. Los parámetros siguen el orden de VALUES.
    // $2 es el correo normalizado, $3 es el hash y $4 el rol. $10 guarda carrera solo para estudiantes.
    // RETURNING recupera la fila creada. El error 23505 indica que se violó una restricción de unicidad.
    const resultado = await pool.query<UsuarioAuth>(
      `INSERT INTO usuarios (
        nombre, correo, password_hash, rol, activo, cedula,
        fecha_nacimiento, fecha_ingreso, nacionalidad, genero, carrera_codigo
      ) VALUES ($1, $2, $3, $4, TRUE, $5, $6, $7, $8, $9, $10)
      RETURNING ${columnasUsuario}`,
      [
        datos.nombre,
        datos.correo.trim().toLowerCase(),
        passwordHash,
        rol,
        datos.cedula.trim(),
        datos.fechaNacimiento,
        datos.fechaIngreso,
        datos.nacionalidad,
        datos.genero,
        rol === "estudiante" ? datos.carreraCodigo ?? null : null
      ]
    );

    return resultado.rows[0] ?? null;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return null;
    }
    throw error;
  }
}
export async function listarUsuarios() {
    const resultado = await pool.query(
        `SELECT id, nombre, correo, rol, activo
         FROM usuarios
         ORDER BY id DESC`
    );

    return resultado.rows;
}