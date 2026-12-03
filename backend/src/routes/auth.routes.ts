import { Router } from "express";
import { login, listarProfesores,listarUsuarios, logout, refresh, registrarEstudiante, registrarUsuario, } from "../controllers/auth.controller";
import { autenticar, autorizar } from "../middlewares/auth.middleware";

const router = Router();

router.post("/login", login);
router.post("/register", registrarEstudiante);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/usuarios", autenticar, autorizar("admin"), registrarUsuario);
router.get("/profesores", autenticar, autorizar("admin"), listarProfesores);
router.get("/usuarios", autenticar, autorizar("admin"), listarUsuarios);

export default router;

/* rutas de registro,inicio,cierre y renovacion de sesion. 

USUARIO
*/