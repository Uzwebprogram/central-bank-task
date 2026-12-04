import { ValidationError, ValidationPipe } from '@nestjs/common';
import { ErrorCode, type ApiFieldError } from '@urm/shared';
import { AppException } from '../errors/app.exception';

function flatten(errors: ValidationError[], parent = ''): ApiFieldError[] {
  return errors.flatMap((error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const own = error.constraints
      ? // first failed constraint is enough for the user; order follows the decorators
        [{ field, message: Object.values(error.constraints)[0] ?? 'Noto‘g‘ri qiymat' }]
      : [];
    return [...own, ...flatten(error.children ?? [], field)];
  });
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    stopAtFirstError: true,
    exceptionFactory: (errors) =>
      new AppException(ErrorCode.VALIDATION_ERROR, undefined, flatten(errors)),
  });
}
