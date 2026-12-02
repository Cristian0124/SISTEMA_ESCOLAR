// PALABRAS CLAVE: academico | académico | carreras | facultades | pensum | usuarios | estudiantes
// Catálogo académico y asignación inicial de carrera a estudiantes.
// Controlador HTTP: recibe la petición y construye la respuesta; delega las operaciones.

import type { RequestHandler } from 'express';
import * as servicio from '../services/academico.service';

// BUSCAR: academico | facultades: consulta las facultades del catálogo.
export const listarFacultades: RequestHandler = async (_req, res) => {
  res.json(await servicio.listarFacultades());
};

// BUSCAR: academico | carreras | pensum: consulta las carreras disponibles.
export const listarCarreras: RequestHandler = async (_req, res) => {
  res.json(await servicio.listarCarreras());
};

// BUSCAR: academico | pensum | materias: consulta el plan de la carrera indicada.
export const consultarPensum: RequestHandler = async (req, res) => {
  res.json(await servicio.consultarPensum(String(req.params.codigo)));
};

// BUSCAR: usuarios | estudiantes | carreras: consulta estudiantes pendientes de asignación.
export const listarEstudiantesSinCarrera: RequestHandler = async (_req, res) => {
  res.json(await servicio.listarEstudiantesSinCarrera());
};

// BUSCAR: usuarios | estudiantes | carreras: asigna carrera a un estudiante que aún no tiene una.
export const asignarCarreraInicial: RequestHandler = async (req, res) => {
  res.json(await servicio.asignarCarreraInicial(Number(req.params.id), req.body));
};
