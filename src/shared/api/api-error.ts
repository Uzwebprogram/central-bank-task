import type { ApiFailure, ApiFieldError, ErrorCode } from '../contracts';
import { ERROR_MESSAGES } from '../contracts';
import { i18n } from '../i18n';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static fromResponse(status: number, body: unknown): ApiError {
    if (body && typeof body === 'object' && (body as ApiFailure).success === false) {
      const failure = body as ApiFailure;
      return new ApiError(status, failure.code, failure.message, failure.details);
    }
    if (status === 0) {
      return new ApiError(0, 'INTERNAL_ERROR', i18n.t('errors.network'));
    }
    return new ApiError(status, 'INTERNAL_ERROR', ERROR_MESSAGES.INTERNAL_ERROR);
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** User-facing text for any error, in the current language. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message;
    // validation messages come localised from the server (Accept-Language)
    if (error.code === 'VALIDATION_ERROR' && error.details.length) return error.details[0]!.message;
    return i18n.t(`errors.codes.${error.code}`);
  }
  return i18n.t('errors.codes.INTERNAL_ERROR');
}
