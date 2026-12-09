import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ApiErrorResponse } from '../common/responses/api-error.response';

export type ErrorStatus = 400 | 401 | 403 | 404 | 409;

const DEFAULT_DESCRIPTIONS: Record<ErrorStatus, string> = {
  400: 'Los datos enviados no son válidos.',
  401: 'Falta el token o ya no es válido.',
  403: 'Tu rol no permite esta acción.',
  404: 'No existe o no pertenece a tu organización.',
  409: 'La operación choca con el estado actual.',
};

export const ApiErrors = (
  ...errors: Array<ErrorStatus | [ErrorStatus, string]>
) =>
  applyDecorators(
    ...errors.map((error) => {
      const [status, description] = Array.isArray(error)
        ? error
        : [error, DEFAULT_DESCRIPTIONS[error]];
      return ApiResponse({ status, description, type: ApiErrorResponse });
    }),
  );
