import { HttpErrorResponse } from '@angular/common/http';

export const apiErrorMessage = (error: unknown): string => {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Could not connect to the server.';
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
  return 'An unexpected error occurred.';
};
