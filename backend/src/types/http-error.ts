// PALABRAS CLAVE: errores | HTTP | codigo | mensaje | validacion
// Define un error con estado HTTP, código de negocio y mensaje para el cliente.

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly codigo: string,
    mensaje: string
  ) {
    super(mensaje);
    this.name = "HttpError";
  }
}