// PALABRAS CLAVE: academico | académico | carreras | facultades | pensum | usuarios | estudiantes
// Catálogo académico y asignación inicial de carrera a estudiantes.
// Esquema de validación: define los campos admitidos por la operación.

import { z } from 'zod';

export const esquemaAsignacionCarrera = z.object({
  carreraCodigo: z.string().min(1).max(10),
}).strict();
