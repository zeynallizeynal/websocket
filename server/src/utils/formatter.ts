import { ValidationError } from 'class-validator';

type FieldError = { field: string; messages: string[] };

export function formatErrors(errors: ValidationError[], parent = ''): FieldError[] {
  return errors.flatMap((e) => {
    const field = parent ? `${parent}.${e.property}` : e.property;

    const own: FieldError[] = e.constraints
      ? [{ field, messages: Object.values(e.constraints) }]
      : [];

    return [...own, ...formatErrors(e.children ?? [], field)];
  });
}