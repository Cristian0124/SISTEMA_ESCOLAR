// PALABRAS CLAVE: simulacion | simulación | pruebas de carga | demostracion | telemetria | telemetría
// Demostración de matrícula masiva y consulta de su progreso y resultado.
// Controlador HTTP: recibe la petición y construye la respuesta; delega las operaciones.

import type { RequestHandler } from "express";
import { consultarSimulacion, iniciarSimulacion } from "../services/simulacion.service";

// BUSCAR: simulacion | progreso: responde con el estado de la demostración.
export const estadoSimulacion: RequestHandler = (_req,res) => {
  res.setHeader("Cache-Control","no-store");
  res.json(consultarSimulacion());
};
// BUSCAR: simulacion | pruebas de carga: solicita el inicio de la demostración.
export const ejecutarSimulacion: RequestHandler = async (req,res,next) => {
  try { res.status(202).json(await iniciarSimulacion(req.body)); }
  catch (error) { next(error); }
};
