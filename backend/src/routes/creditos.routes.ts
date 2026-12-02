// PALABRAS CLAVE: creditos | créditos | estudiantes | cupo de creditos
// Balance de créditos del estudiante. Las solicitudes de créditos extra no tienen un flujo activo en la API.
// Rutas: asocia métodos y direcciones HTTP con controladores y permisos.

import { Router } from "express";
import { obtenerMisCreditos } from "../controllers/creditos.controller";
import { autenticar, autorizar } from "../middlewares/auth.middleware";
const router = Router();
router.get("/mios",autenticar,autorizar("estudiante"),obtenerMisCreditos);
export default router;
