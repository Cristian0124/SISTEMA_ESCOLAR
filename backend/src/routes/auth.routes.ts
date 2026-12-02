// PALABRAS CLAVE: usuarios | autenticacion | autenticación | inicio de sesion | inicio de sesión | login | registro | contraseñas | roles
// Registro de cuentas, credenciales y autenticación de usuarios.
// Rutas: asocia métodos y direcciones HTTP con controladores y permisos.

import { Router } from "express";
import { login, listarProfesores, logout, refresh, registrarEstudiante, registrarUsuario } from "../controllers/auth.controller";
import { autenticar, autorizar } from "../middlewares/auth.middleware";

const router = Router();

router.post("/login", login);
router.post("/register", registrarEstudiante);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/usuarios", autenticar, autorizar("admin"), registrarUsuario);
router.get("/profesores", autenticar, autorizar("admin"), listarProfesores);

export default router;
