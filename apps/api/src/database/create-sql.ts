import postgres from 'postgres';

export type Sql = postgres.Sql;

/** Builds a postgres.js client that maps snake_case columns to camelCase fields. */
export function createSql(url: string, options: postgres.Options<Record<string, never>> = {}): Sql {
  return postgres(url, {
    max: 10,
    idle_timeout: 30,
    connect_timeout: 10,
    transform: postgres.camel,
    onnotice: () => undefined,
    ...options,
  });
}
