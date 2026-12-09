import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ApiErrorResponse } from '../common/responses/api-error.response';

export type ErrorStatus = 400 | 401 | 403 | 404 | 409;

const DEFAULT_DESCRIPTIONS: Record<ErrorStatus, string> = {
  400: 'The submitted data is not valid.',
  401: 'The token is missing or no longer valid.',
  403: 'Your role does not allow this action.',
  404: 'It does not exist or does not belong to your organization.',
  409: 'The operation conflicts with the current state.',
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
