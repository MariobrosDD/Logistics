import { HttpErrorResponse } from '@angular/common/http';

export const apiErrorMessage = (error: unknown): string => {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor.';
    }
    const message = (error.error as { message?: string | string[] } | null)
      ?.message;
    if (Array.isArray(message)) {
      return message.join('. ');
    }
    if (message) {
      return message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Ocurrió un error inesperado.';
};
