// PALABRAS CLAVE: matriculas | matrículas | inscripciones | estudiantes | cursos | cupos
// Gestión de matrículas y consultas de estudiantes y docentes.
// Controlador HTTP: recibe la petición y construye la respuesta; delega las operaciones.

import type { RequestHandler, Response } from "express";
import type { UsuarioAutenticado } from "../middlewares/auth.middleware";
import { HttpError } from "../types/http-error";
import {
  listarMisMatriculas as listarMisMatriculasServicio,
  listarTodasMatriculasAdministrador as listarTodasMatriculasAdministradorServicio,
  eliminarMatricula as eliminarMatriculaServicio,
  listarCursosAsignadosProfesor as listarCursosAsignadosProfesorServicio,
  listarEstudiantesDeCursoProfesor as listarEstudiantesDeCursoProfesorServicio
} from "../services/matriculas.service";
import {
  obtenerAvancePensum as obtenerAvancePensumServicio,
  listarMisCalificaciones as listarMisCalificacionesServicio,
  registrarCalificacion as registrarCalificacionServicio
} from '../services/calificaciones.service';

function obtenerUsuarioId(res: Response): number {
  const usuario = res.locals.usuario as
    | UsuarioAutenticado
    | undefined;

  if (!usuario) {
    throw new HttpError(
      401,
      "SESION_REQUERIDA",
      "Debes iniciar sesión"
    );
  }

  return usuario.id;
}

function esIdValido(valor: unknown): valor is number {
  return (
    typeof valor === "number" &&
    Number.isSafeInteger(valor) &&
    valor > 0 &&
    valor <= 2147483647
  );
}

// BUSCAR: matriculas | estudiantes: consulta las inscripciones del estudiante autenticado.
export const listarMisMatriculas: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const usuarioId = obtenerUsuarioId(res);
    const matriculas = await listarMisMatriculasServicio(usuarioId);

    // El frontend espera directamente un arreglo.
    res.status(200).json(matriculas);
  } catch (error) {
    next(error);
  }
};

// BUSCAR: matriculas | administradores: consulta las inscripciones del periodo para administración.
export const listarTodasMatriculasAdministrador: RequestHandler = async (_req, res, next) => {
  try {
    const matriculas = await listarTodasMatriculasAdministradorServicio(obtenerUsuarioId(res));
    res.status(200).json(matriculas);
  } catch (error) {
    next(error);
  }
};

// BUSCAR: pensum | avance | prerrequisitos | aprobadas: consulta el avance académico del estudiante.
export const obtenerAvancePensum: RequestHandler = async (_req, res, next) => {
  try {
    const usuarioId = obtenerUsuarioId(res);
    const avance = await obtenerAvancePensumServicio(usuarioId);
    res.status(200).json(avance);
  } catch (error) {
    next(error);
  }
};

// BUSCAR: calificaciones | notas | estudiantes: consulta las notas asociadas a las matrículas actuales.
export const listarMisCalificaciones: RequestHandler = async (_req, res, next) => {
  try {
    const calificaciones = await listarMisCalificacionesServicio(obtenerUsuarioId(res));
    res.status(200).json(calificaciones);
  } catch (error) {
    next(error);
  }
};

// BUSCAR: calificaciones | notas | cortes | docentes: procesa el registro de una nota.
export const registrarCalificacion: RequestHandler = async (req, res, next) => {
  try {
    const registradaPor = obtenerUsuarioId(res);
    const usuarioId = Number(req.params.usuarioId);
    const codigoMateria = req.params.codigoMateria;
    const cortes = req.body?.nota !== undefined
      ? { corte1:req.body.nota, corte2:req.body.nota, corte3:req.body.nota }
      : { corte1: req.body?.corte1, corte2: req.body?.corte2, corte3: req.body?.corte3 };

    if (!esIdValido(usuarioId) || typeof codigoMateria !== "string" || !/^(?:[A-Z]{3}\d{2}|\d{5})$/.test(codigoMateria)) {
      throw new HttpError(400, "DATOS_INVALIDOS", "El estudiante o el código de materia no es válido");
    }
    if (Object.values(cortes).some((corte) => typeof corte !== "number")) {
      throw new HttpError(400, "CORTES_INVALIDOS", "Debes enviar los tres cortes como valores numericos");
    }

    const resultado = await registrarCalificacionServicio(registradaPor, usuarioId, codigoMateria, cortes as { corte1: number; corte2: number; corte3: number });
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

// BUSCAR: cursos | docentes | profesores: consulta los grupos del profesor autenticado.
export const listarCursosDocente: RequestHandler = async (_req, res, next) => {
  try {
    res.status(200).json(await listarCursosAsignadosProfesorServicio(obtenerUsuarioId(res)));
  } catch (error) {
    next(error);
  }
};

// BUSCAR: usuarios | estudiantes | cursos | docentes: consulta los estudiantes del grupo autorizado.
export const listarEstudiantesDeCursoDocente: RequestHandler = async (req, res, next) => {
  try {
    const parametro = req.params.cursoId;
    if (typeof parametro !== "string" || !/^[1-9]\d*$/.test(parametro)) {
      throw new HttpError(400, "CURSO_INVALIDO", "El identificador del curso no es válido");
    }
    const cursoId = Number(parametro);
    if (!esIdValido(cursoId)) {
      throw new HttpError(400, "CURSO_INVALIDO", "El identificador del curso no es válido");
    }

    res.status(200).json(await listarEstudiantesDeCursoProfesorServicio(obtenerUsuarioId(res), cursoId));
  } catch (error) {
    next(error);
  }
};

// BUSCAR: matriculas | retiro | cancelar: retira una matrícula propia del periodo actual.
export const eliminarMatricula: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const usuarioId = obtenerUsuarioId(res);
    const parametro = req.params.id;

    if (
      typeof parametro !== "string" ||
      !/^[1-9]\d*$/.test(parametro)
    ) {
      throw new HttpError(
        400,
        "MATRICULA_INVALIDA",
        "El identificador de matrícula no es válido"
      );
    }

    const matriculaId = Number(parametro);

    if (!esIdValido(matriculaId)) {
      throw new HttpError(
        400,
        "MATRICULA_INVALIDA",
        "El identificador de matrícula no es válido"
      );
    }

    await eliminarMatriculaServicio(usuarioId, matriculaId);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
