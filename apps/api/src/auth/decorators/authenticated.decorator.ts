import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ApiErrors } from '../../docs/api-errors.decorator';

export const Authenticated = () =>
  applyDecorators(ApiBearerAuth(), ApiErrors(401));
