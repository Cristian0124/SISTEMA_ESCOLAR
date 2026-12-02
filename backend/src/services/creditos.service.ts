// PALABRAS CLAVE: creditos | créditos | estudiantes | cupo de creditos
// Balance de créditos del estudiante. Las solicitudes de créditos extra no tienen un flujo activo en la API.
// Servicio: aplica reglas y coordina las operaciones del módulo.

import { validarEstudiante } from "./estudiantes.service";
import { obtenerResumenCreditos } from "../repositorios/creditos.repository";

// BUSCAR: creditos | estudiantes: consulta el resumen de créditos del usuario.
export async function obtenerMisCreditos(usuarioId: number) {
  await validarEstudiante(usuarioId);
  return obtenerResumenCreditos(usuarioId);
}
