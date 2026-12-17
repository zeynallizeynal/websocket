import {
    ClassConstructor,
    ClassTransformOptions,
    plainToInstance,
} from 'class-transformer';

export function toInstance<T, V>(
    cls: ClassConstructor<T>,
    plain: V | V[],
    options?: ClassTransformOptions,
) {
    return plainToInstance(cls, plain, {
        excludeExtraneousValues: true,
        ...options,
    });
}
