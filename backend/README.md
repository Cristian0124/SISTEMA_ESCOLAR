# Backend de SIS 2.0

Configura .env y ejecuta npm.cmd run db:migrate y npm.cmd run db:check antes de iniciar.

npm.cmd run dev compila en modo observación e inicia la API con consumidores embebidos.
npm.cmd run build compila TypeScript.
npm.cmd test ejecuta las pruebas sobre esquemas temporales.
npm.cmd run control-admin abre el menú de creación y administración de cuentas.

Con WORKER_EMBEBIDO=false la API conserva la recepción de solicitudes y npm.cmd run worker inicia los consumidores en otro proceso. Ambos deben usar la misma base.

## API de matrícula

POST /api/matriculas recibe cursoId y admite Idempotency-Key con un UUID. Devuelve 202 mientras la solicitud está pendiente.
GET /api/matriculas/solicitudes devuelve las solicitudes del estudiante autenticado.
GET /api/matriculas/solicitudes/:id consulta una solicitud propia.
GET /api/matriculas/mias devuelve las matrículas confirmadas.
GET /api/matriculas/admin/todas requiere administrador.
DELETE /api/matriculas/:id permite retirar una matrícula propia.

GET /api/masiva/periodo consulta el periodo.
PUT /api/masiva/periodo requiere administrador y recibe apertura, cierre y habilitado.
GET /api/masiva/monitoreo requiere administrador.

Las rutas académicas y de cursos conservan sus contratos. El historial de notas acepta una nota final en la operación de registro. La compatibilidad con el cuerpo histórico de tres cortes se conserva.

Los módulos de perfiles, soporte y solicitud de créditos adicionales se retiraron del alcance de la aplicación.

GET /api/masiva/simulacion consulta el estado de la demostración y POST /api/masiva/simulacion la inicia. Ambos requieren administrador. El cuerpo del POST incluye estudiantes, cupos y modoExposicion. El escenario utiliza el backend compilado y permisos de creación de esquemas.

## Guía para buscar y modificar el backend

En VS Code usa Ctrl+Shift+F y limita los archivos a backend/src/** para buscar implementación, backend/tests/** para pruebas o backend/** para incluir documentación y scripts. Desactiva la búsqueda por expresión regular si buscas frases.

Cada archivo de código comienza con PALABRAS CLAVE y su responsabilidad. Los comentarios BUSCAR junto a las funciones principales indican qué hacen. Hay variantes con y sin tilde para inicio de sesion, autenticacion, matriculas y telemetria.

| Tema que necesitas ajustar | Archivos principales |
| --- | --- |
| Usuarios, registro, inicio de sesion, login y contraseñas | [rutas](src/routes/auth.routes.ts), [controlador](src/controllers/auth.controller.ts), [servicio](src/services/auth.service.ts), [repositorio](src/repositorios/auth.repository.ts) |
| Sesiones, refresh y logout | [servicio](src/services/auth.service.ts), [repositorio de sesiones](src/repositorios/sesiones.repository.ts) |
| Usuarios, permisos y roles | [middleware](src/middlewares/auth.middleware.ts), routes/ del módulo |
| Administradores por terminal | [control-admin](src/scripts/control-admin.ts) |
| Carreras, facultades y pensum | [servicio académico](src/services/academico.service.ts), [repositorio](src/repositorios/academico.repository.ts) |
| Cursos, grupos, oferta y profesores | [controlador](src/controllers/cursos.controller.ts), [servicio](src/services/cursos.service.ts), [repositorio](src/repositorios/cursos.repository.ts) |
| Horarios y cruces | [normalización](src/services/horarios.service.ts), [validación al matricular](src/repositorios/matriculas.repository.ts) |
| Calificaciones, notas y avance | [controlador](src/controllers/matriculas.controller.ts), [servicio](src/services/calificaciones.service.ts), [repositorio](src/repositorios/calificaciones.repository.ts) |
| Creditos disponibles y límites | [resumen](src/repositorios/creditos.repository.ts), [validación al matricular](src/repositorios/matriculas.repository.ts) |
| Matriculas, cupos y prerrequisitos | [recepción HTTP](src/controllers/masiva.controller.ts), [transacción](src/repositorios/matriculas.repository.ts) |
| Cola, solicitudes, idempotencia y reintentos | [solicitudes](src/repositorios/solicitudes.repository.ts), [worker](src/colas/matriculas.worker.ts) |
| Reservas y recuperacion | [reserva](src/reservas/reservas.service.ts), [reconciliación](src/reservas/reconciliacion.ts) |
| Periodos, apertura y cierre | [servicio](src/services/periodos.service.ts), [repositorio](src/repositorios/periodos.repository.ts) |
| Telemetria, métricas y monitoreo | [métricas](src/monitoreo/metricas.ts), [registro de carga](src/repositorios/telemetria.repository.ts), [endpoint](src/controllers/masiva.controller.ts) |
| Simulacion y pruebas de carga | [servicio](src/services/simulacion.service.ts), [controlador](src/controllers/simulacion.controller.ts) |
| Arranque y configuracion | [servidor](src/server.ts), [Express](src/app.ts), config/ |
| Base de datos y migraciones | [verificador](src/config/schema.ts), [ejecutor](src/scripts/migraciones.ts), database/migrations/ |
| Errores, correlacion y limites HTTP | middlewares/ |

### Qué responsabilidad cambiar

- routes/: dirección, método HTTP y permisos.
- controllers/: parámetros, validación de entrada y respuesta HTTP.
- services/: reglas de negocio y coordinación.
- repositorios/: SQL y transacciones; también reglas de matrícula que requieren bloqueos.
- database/migrations/: estructura y datos iniciales. Para cambiar una base instalada, agrega una migración y regístrala en src/database/migraciones.ts; editar un SQL aplicado no lo ejecuta de nuevo.
- tests/: comprobación del comportamiento de cada módulo.

### Configuración y alcance

- package.json: comandos de desarrollo, compilación, pruebas, migraciones y workers; dependencias. JSON no admite comentarios.
- tsconfig.json: configuración de TypeScript, entrada src y salida dist.
- .env.example: nombres de variables. .env contiene valores locales y no debe usarse como documentación pública de credenciales.
- node_modules/, dist/ y package-lock.json: dependencias, salida compilada y versiones resueltas; busca cambios funcionales en src/.
- Redis no se utiliza en ejecución: la cola y las reservas usan PostgreSQL.
- Permanecen tablas de perfiles, soporte y créditos extra aunque sus flujos fueron retirados de la API.
- El catálogo inicial cubre cinco semestres y carga prerrequisitos solamente para Sistemas.

### Inventario de archivos documentados

- [src/app.ts](src/app.ts): Configura Express, middlewares, límites, rutas y manejo de errores.
- [src/colas/matriculas.cola.ts](src/colas/matriculas.cola.ts): Reexporta las funciones de recepción y toma de solicitudes de la cola persistente.
- [src/colas/matriculas.worker.ts](src/colas/matriculas.worker.ts): Consume solicitudes, reserva cupos, confirma matrículas y ejecuta mantenimiento periódico.
- [src/config/database.ts](src/config/database.ts): Crea el pool compartido de conexiones a PostgreSQL.
- [src/config/env.ts](src/config/env.ts): Carga variables de entorno y comprueba secretos JWT en producción.
- [src/config/redis.ts](src/config/redis.ts): Define una interfaz reservada para uso futuro; Redis no se conecta ni se utiliza en ejecución.
- [src/config/schema.ts](src/config/schema.ts): Detecta migraciones pendientes y verifica la estructura necesaria para iniciar.
- [src/controllers/academico.controller.ts](src/controllers/academico.controller.ts): Catálogo académico y asignación inicial de carrera a estudiantes.
- [src/controllers/auth.controller.ts](src/controllers/auth.controller.ts): Registro de cuentas, credenciales y autenticación de usuarios.
- [src/controllers/creditos.controller.ts](src/controllers/creditos.controller.ts): Balance de créditos del estudiante. Las solicitudes de créditos extra no tienen un flujo activo en la API.
- [src/controllers/cursos.controller.ts](src/controllers/cursos.controller.ts): Oferta de cursos, creación de grupos y asignación de docentes.
- [src/controllers/masiva.controller.ts](src/controllers/masiva.controller.ts): Recepción de solicitudes de matrícula, configuración del periodo y consulta de monitoreo.
- [src/controllers/matriculas.controller.ts](src/controllers/matriculas.controller.ts): Gestión de matrículas y consultas de estudiantes y docentes.
- [src/controllers/simulacion.controller.ts](src/controllers/simulacion.controller.ts): Demostración de matrícula masiva y consulta de su progreso y resultado.
- [src/database/migraciones.ts](src/database/migraciones.ts): Enumera los archivos SQL y su orden de aplicación.
- [src/database/migrations/001_esquema.sql](src/database/migrations/001_esquema.sql): Crea tablas, índices, funciones y trigger del esquema académico inicial. Incluye tablas de módulos retirados.
- [src/database/migrations/002_catalogo_academico.sql](src/database/migrations/002_catalogo_academico.sql): Carga cinco semestres de BIO, IND y SIS; los prerrequisitos cargados corresponden a SIS.
- [src/database/migrations/003_matricula_masiva.sql](src/database/migrations/003_matricula_masiva.sql): Crea tablas e índices para procesamiento persistente de matrículas y control de peticiones.
- [src/database/migrations/004_telemetria_carga.sql](src/database/migrations/004_telemetria_carga.sql): Crea el registro persistente de pruebas de carga y su índice por fecha.
- [src/middlewares/auth.middleware.ts](src/middlewares/auth.middleware.ts): Verifica el token de acceso, el estado actual de la cuenta y los roles permitidos.
- [src/middlewares/correlacion.middleware.ts](src/middlewares/correlacion.middleware.ts): Asigna o conserva un identificador válido para rastrear cada petición HTTP.
- [src/middlewares/error.middleware.ts](src/middlewares/error.middleware.ts): Convierte errores en respuestas HTTP y registra referencias sin exponer datos sensibles.
- [src/middlewares/rate-limit.middleware.ts](src/middlewares/rate-limit.middleware.ts): Limita peticiones por IP o usuario con contadores compartidos en PostgreSQL.
- [src/monitoreo/eventos.ts](src/monitoreo/eventos.ts): Reexporta la consulta de métricas; no implementa un transporte de eventos en tiempo real.
- [src/monitoreo/metricas.ts](src/monitoreo/metricas.ts): Mide HTTP y recursos del proceso; consulta solicitudes, reservas, workers y pruebas de carga.
- [src/repositorios/academico.repository.ts](src/repositorios/academico.repository.ts): Catálogo académico y asignación inicial de carrera a estudiantes.
- [src/repositorios/auth.repository.ts](src/repositorios/auth.repository.ts): Registro de cuentas, credenciales y autenticación de usuarios.
- [src/repositorios/calificaciones.repository.ts](src/repositorios/calificaciones.repository.ts): Registro de notas y consulta del avance académico del estudiante.
- [src/repositorios/creditos.repository.ts](src/repositorios/creditos.repository.ts): Balance de créditos del estudiante. Las solicitudes de créditos extra no tienen un flujo activo en la API.
- [src/repositorios/cursos.repository.ts](src/repositorios/cursos.repository.ts): Oferta de cursos, creación de grupos y asignación de docentes.
- [src/repositorios/matriculas.repository.ts](src/repositorios/matriculas.repository.ts): Gestión de matrículas y consultas de estudiantes y docentes.
- [src/repositorios/periodos.repository.ts](src/repositorios/periodos.repository.ts): Consulta y configuración de la ventana de matrícula del semestre actual.
- [src/repositorios/sesiones.repository.ts](src/repositorios/sesiones.repository.ts): Persistencia, rotación y revocación de sesiones de usuarios.
- [src/repositorios/solicitudes.repository.ts](src/repositorios/solicitudes.repository.ts): Persistencia y estados de solicitudes; asignación de trabajo y confirmación por token.
- [src/repositorios/telemetria.repository.ts](src/repositorios/telemetria.repository.ts): Registro compartido del progreso y resultado de pruebas de carga en PostgreSQL.
- [src/reservas/reconciliacion.ts](src/reservas/reconciliacion.ts): Recupera trabajos vencidos y limpia reservas, workers y contadores caducados.
- [src/reservas/reservas.service.ts](src/reservas/reservas.service.ts): Reserva temporalmente un cupo, comprobando ocupación y validez del trabajo asignado.
- [src/routes/academico.routes.ts](src/routes/academico.routes.ts): Catálogo académico y asignación inicial de carrera a estudiantes.
- [src/routes/api.routes.ts](src/routes/api.routes.ts): Monta las rutas de cada módulo y define endpoints de salud de la API.
- [src/routes/auth.routes.ts](src/routes/auth.routes.ts): Registro de cuentas, credenciales y autenticación de usuarios.
- [src/routes/creditos.routes.ts](src/routes/creditos.routes.ts): Balance de créditos del estudiante. Las solicitudes de créditos extra no tienen un flujo activo en la API.
- [src/routes/cursos.routes.ts](src/routes/cursos.routes.ts): Oferta de cursos, creación de grupos y asignación de docentes.
- [src/routes/masiva.routes.ts](src/routes/masiva.routes.ts): Recepción de solicitudes de matrícula, configuración del periodo y consulta de monitoreo.
- [src/routes/matriculas.routes.ts](src/routes/matriculas.routes.ts): Gestión de matrículas y consultas de estudiantes y docentes.
- [src/schemas/academico.schema.ts](src/schemas/academico.schema.ts): Catálogo académico y asignación inicial de carrera a estudiantes.
- [src/scripts/control-admin.ts](src/scripts/control-admin.ts): Menú de terminal para crear administradores, cambiar contraseñas y borrar cuentas con comprobaciones.
- [src/scripts/migraciones.ts](src/scripts/migraciones.ts): Aplica migraciones en transacciones o comprueba el esquema según el comando.
- [src/server.ts](src/server.ts): Verifica el esquema, inicia la API y opcionalmente el worker; cierra recursos al detenerse.
- [src/services/academico.service.ts](src/services/academico.service.ts): Catálogo académico y asignación inicial de carrera a estudiantes.
- [src/services/auth.service.ts](src/services/auth.service.ts): Registro de cuentas, credenciales y autenticación de usuarios.
- [src/services/calificaciones.service.ts](src/services/calificaciones.service.ts): Registro de notas y consulta del avance académico del estudiante.
- [src/services/creditos.service.ts](src/services/creditos.service.ts): Balance de créditos del estudiante. Las solicitudes de créditos extra no tienen un flujo activo en la API.
- [src/services/cursos.service.ts](src/services/cursos.service.ts): Oferta de cursos, creación de grupos y asignación de docentes.
- [src/services/estudiantes.service.ts](src/services/estudiantes.service.ts): Validación de existencia, estado activo y rol de estudiante.
- [src/services/horarios.service.ts](src/services/horarios.service.ts): Validación y normalización de bloques de clase por día y hora.
- [src/services/matriculas.service.ts](src/services/matriculas.service.ts): Gestión de matrículas y consultas de estudiantes y docentes.
- [src/services/periodos.service.ts](src/services/periodos.service.ts): Consulta y configuración de la ventana de matrícula del semestre actual.
- [src/services/simulacion.service.ts](src/services/simulacion.service.ts): Demostración de matrícula masiva y consulta de su progreso y resultado.
- [src/types/http-error.ts](src/types/http-error.ts): Define un error con estado HTTP, código de negocio y mensaje para el cliente.
- [src/worker.ts](src/worker.ts): Inicia consumidores en un proceso independiente de la API.
- [tests/academico.test.ts](tests/academico.test.ts): Catálogo académico y asignación inicial de carrera a estudiantes.
- [tests/acceso.test.ts](tests/acceso.test.ts): Comprueba el rechazo de cuentas desactivadas y tokens con roles desactualizados.
- [tests/auth.test.ts](tests/auth.test.ts): Registro de cuentas, credenciales y autenticación de usuarios.
- [tests/database.fixture.ts](tests/database.fixture.ts): Prepara un esquema temporal con las migraciones y devuelve su función de limpieza.
- [tests/errores.test.ts](tests/errores.test.ts): Comprueba estados HTTP y que los errores no revelen información sensible.
- [tests/grupos.test.ts](tests/grupos.test.ts): Comprueba calificaciones por docente y matrícula única por asignatura entre grupos.
- [tests/horarios.test.ts](tests/horarios.test.ts): Validación y normalización de bloques de clase por día y hora.
- [tests/masiva.test.ts](tests/masiva.test.ts): Recepción de solicitudes de matrícula, configuración del periodo y consulta de monitoreo.
- [tests/oferta.test.ts](tests/oferta.test.ts): Comprueba creación de grupos con varias sesiones y rechazo de horarios inválidos.
- [tests/prerrequisitos.test.ts](tests/prerrequisitos.test.ts): Comprueba la carga de prerrequisitos de Sistemas en el catálogo.
- [tests/sesiones.test.ts](tests/sesiones.test.ts): Persistencia, rotación y revocación de sesiones de usuarios.
- [tests/simulacion.test.ts](tests/simulacion.test.ts): Demostración de matrícula masiva y consulta de su progreso y resultado.
- [tests/telemetria.test.ts](tests/telemetria.test.ts): Registro compartido del progreso y resultado de pruebas de carga en PostgreSQL.
- [scripts/dev.cjs](scripts/dev.cjs): Observa TypeScript y reinicia el servidor compilado cuando no hay errores.
