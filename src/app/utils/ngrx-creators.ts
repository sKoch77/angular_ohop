import { HttpError } from '../models/http-error/http-error.model';

export function payload<P>() {
  return (args: P) => ({ payload: { ...args } });
}

export function httpError<P = object>() {
  return (args: { error: HttpError } & P) => ({ payload: { ...args } });
}
