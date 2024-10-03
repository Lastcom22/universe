/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

export type Result<T, R = Error> = { ok: true; value: T } | { ok: false; error: R };

export interface Matchers<T, E extends Error, R1, R2> {
  ok(value: T): R1;
  err(error: E): R2;
}
export const match =
  <T, E extends Error, R1, R2>(matchers: Matchers<T, E, R1, R2>) =>
  (result: Result<T, E>) =>
    result.ok === true ? matchers.ok(result.value) : matchers.err(result.error);

export const encaseAsync =
  <T, A extends any[], R extends Error>(fn: (...args: A) => Promise<T>) =>
  (...args: A) =>
    fn(...args)
      .then((value) => ({ ok: true, value } as const))
      .catch((error) => ({ ok: false, error } as const)) as Promise<Result<T, R>>;

export const encase =
  <T, A extends any[]>(fn: (...args: A) => T) =>
  (...args: A) => {
    try {
      return { ok: true, value: fn(...args) } as const;
    } catch (error) {
      return { ok: false, error } as const;
    }
  };
export const map =
  <T, R, E extends Error>(fn: (value: T) => R) =>
  (result: Result<T, E>): Result<R, E> =>
    result.ok === true ? { ok: true, value: fn(result.value) } : { ok: false, error: result.error };

export const bind =
  <T, R, E extends Error>(fn: (value: T) => Result<R>) =>
  (result: Result<T, E>): Result<R, E> => {
    if (result.ok) {
      const res = fn(result.value);
      if (res.ok) {
        return { ok: true, value: res.value };
      }
      return { ok: false, error: (res as { ok: false; error: E }).error };
    }
    return { ok: false, error: (result as { ok: false; error: E }).error };
  };

type SafeFunction<T, E extends Error> = (t: T) => Result<T, E>;
export function pipe<T, E extends Error>(...fns: SafeFunction<T, E>[]) {
  return (x: T) => fns.reduce((v, f) => bind(f)(v), { ok: true, value: x } as Result<T>);
}
