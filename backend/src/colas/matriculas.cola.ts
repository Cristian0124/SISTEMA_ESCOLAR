// PALABRAS CLAVE: matriculas | cola | PostgreSQL | solicitudes
// Reexporta las funciones de recepción y toma de solicitudes de la cola persistente.

// La cola es persistente en PostgreSQL. SKIP LOCKED reparte trabajos atómicamente
// entre consumidores y el token por intento impide confirmar trabajos vencidos.
export { encolarSolicitud, tomarSolicitud } from "../repositorios/solicitudes.repository";
