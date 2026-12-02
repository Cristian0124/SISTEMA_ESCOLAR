// PALABRAS CLAVE: creditos | créditos | estudiantes | cupo de creditos
// Balance de créditos del estudiante. Las solicitudes de créditos extra no tienen un flujo activo en la API.
// Controlador HTTP: recibe la petición y construye la respuesta; delega las operaciones.

import type { RequestHandler } from "express";
import { obtenerMisCreditos as consultar } from "../services/creditos.service";

// BUSCAR: creditos | estudiantes: consulta el resumen de créditos del usuario.
export const obtenerMisCreditos: RequestHandler = async (_req,res,next) => {
  try { res.json(await consultar(res.locals.usuario.id as number)); }
  catch (error) { next(error); }
};
