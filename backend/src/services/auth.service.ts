// PALABRAS CLAVE: usuarios | autenticacion | autenticación | inicio de sesion | inicio de sesión | login | registro | contraseñas | roles
// Registro de cuentas, credenciales y autenticación de usuarios.
// Servicio: aplica reglas y coordina las operaciones del módulo.

import { createHash, randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_ACCESS_SECRET, JWT_REFRESH_SECRET } from "../config/env";
import {
	buscarUsuarioPorCorreo,
	buscarUsuarioPorId,
	listarProfesoresActivos as listarProfesoresActivosRepositorio,
	crearEstudiante,
	crearUsuarioAdministrado,
	type NuevoEstudiante,
	type RolUsuario,
	type UsuarioAuth
} from "../repositorios/auth.repository";

import { pool } from "../config/database";
import { HttpError } from "../types/http-error";
import { crearSesion, rotarSesion, revocarSesion } from "../repositorios/sesiones.repository";

// BUSCAR: usuarios | registro | carreras: comprueba que la carrera exista.
export async function validarCarrera(codigo: string | null | undefined) {
 if (!codigo || !(await pool.query("SELECT 1 FROM carreras WHERE codigo = $1", [codigo])).rowCount) {
  throw new HttpError(400, "CARRERA_INVALIDA", "Selecciona una carrera de Ingenieria");
 }
}

export interface UsuarioPublico {
	id: number;
	nombre: string;
	rol: RolUsuario;
 carreraCodigo: string | null;
}

export interface Sesion {
	accessToken: string;
	refreshToken: string;
	usuario: UsuarioPublico;
}

function hashToken(token: string): string {
 return createHash("sha256").update(token).digest("hex");
}

function crearRefreshToken(id: number) {
 const vencimiento = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60;
 const token = jwt.sign({ sub: String(id), jti: randomUUID(), exp: vencimiento }, JWT_REFRESH_SECRET);
 return { token, vencimiento: new Date(vencimiento * 1000) };
}

async function emitirSesion(id: number): Promise<Sesion | null> {
 const usuario = await buscarUsuarioPorId(id);
 if (!usuario || !usuario.activo) return null;

 const refresh = crearRefreshToken(usuario.id);
 if (!(await crearSesion(usuario.id, hashToken(refresh.token), refresh.vencimiento))) return null;
 return construirSesion(usuario, refresh.token);
}

function construirSesion(usuario: UsuarioAuth, refreshToken: string): Sesion {

	const usuarioPublico: UsuarioPublico = {
		id: usuario.id,
		nombre: usuario.nombre,
		rol: usuario.rol,
  carreraCodigo: usuario.carreraCodigo
	};
	const accessToken = jwt.sign(usuarioPublico, JWT_ACCESS_SECRET, { expiresIn: "15m" });

	return { accessToken, refreshToken, usuario: usuarioPublico };
}

// BUSCAR: inicio de sesion | inicio de sesión | usuarios | contraseñas: comprueba credenciales y emite una sesión.
export async function iniciarSesion(correo: string, password: string): Promise<Sesion | null> {
 const usuario = await buscarUsuarioPorCorreo(correo);
 if (!usuario || !usuario.activo || !(await bcrypt.compare(password, usuario.password_hash))) return null;

 return emitirSesion(usuario.id);
}

// BUSCAR: usuarios | registro | estudiantes: procesa el registro de una cuenta de estudiante.
export async function registrarEstudiante(datos: NuevoEstudiante): Promise<UsuarioAuth | null> {
 await validarCarrera(datos.carreraCodigo);
 const { password, ...datosUsuario } = datos;
 const passwordHash = await bcrypt.hash(password, 12);
 return crearEstudiante(datosUsuario, passwordHash);
}

// BUSCAR: usuarios | registro | roles: valida la carrera cuando corresponde y cifra la contraseña antes del alta.
export async function registrarUsuarioAdmin(
	datos: NuevoEstudiante,
	rol: "estudiante" | "profesor"
): Promise<UsuarioAuth | null> {
	if (rol === "estudiante") await validarCarrera(datos.carreraCodigo);
	const { password, ...datosUsuario } = datos;
	const passwordHash = await bcrypt.hash(password, 12);
	return crearUsuarioAdministrado(datosUsuario, passwordHash, rol);
}

// BUSCAR: usuarios | profesores | docentes: consulta cuentas activas con rol profesor.
export function listarProfesoresActivos() {
	return listarProfesoresActivosRepositorio();
}

// BUSCAR: usuarios | sesiones | refresh: verifica el JWT y rota el token persistido.
export async function renovarSesion(refreshToken: unknown): Promise<Sesion | null> {
 if (typeof refreshToken !== "string") return null;
 let contenido: jwt.JwtPayload | string;
 try {
  contenido = jwt.verify(refreshToken, JWT_REFRESH_SECRET, { algorithms: ["HS256"] });
 } catch { return null; }
 if (typeof contenido === "string" || typeof contenido.sub !== "string"
   || !/^[1-9]\d*$/.test(contenido.sub) || typeof contenido.exp !== "number"
   || typeof contenido.jti !== "string") return null;
 const usuarioId = Number(contenido.sub);
 if (!Number.isSafeInteger(usuarioId) || usuarioId > 2147483647) return null;
 const nuevo = crearRefreshToken(usuarioId);
 const usuario = await rotarSesion(usuarioId, hashToken(refreshToken), hashToken(nuevo.token), nuevo.vencimiento);
 return usuario ? construirSesion(usuario, nuevo.token) : null;
}

// BUSCAR: usuarios | sesiones | logout: revoca el hash del token de renovación.
export async function cerrarSesion(refreshToken: unknown): Promise<void> {
 if (typeof refreshToken === "string") await revocarSesion(hashToken(refreshToken));
}
import {
    listarUsuarios as listarUsuariosRepositorio
} from "../repositorios/auth.repository";

export function listarUsuarios() {
    return listarUsuariosRepositorio();
}