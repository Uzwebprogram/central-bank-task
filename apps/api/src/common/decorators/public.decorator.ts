import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Skips the session guard. Use only for login flow, health and similar endpoints. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
