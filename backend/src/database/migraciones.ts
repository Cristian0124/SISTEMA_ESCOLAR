// PALABRAS CLAVE: base de datos | migraciones | orden | esquema
// Enumera los archivos SQL y su orden de aplicación.

export const migraciones = [
  { archivo: '001_esquema.sql' },
  { archivo: '002_catalogo_academico.sql' },
  { archivo: '003_matricula_masiva.sql' },
  { archivo: '004_telemetria_carga.sql' },
] as const;
