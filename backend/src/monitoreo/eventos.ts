// PALABRAS CLAVE: telemetria | telemetría | eventos | monitoreo | metricas
// Reexporta la consulta de métricas; no implementa un transporte de eventos en tiempo real.

// El panel consulta instantáneas reales cada dos segundos. Esta función conserva
// un único contrato para el endpoint protegido y posibles transportes futuros.
export { consultarMetricas } from "./metricas";
