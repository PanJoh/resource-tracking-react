import { BadRequestHttpResponse, type Pipe, type PipeMetadata } from "@inversifyjs/http-core";
import { injectable } from "inversify";
import { ZodError } from "zod";

export type SchemaType<S> = S extends {parse: (x: unknown) => infer R} ? R : unknown;

export function ZodPipe<R>(schema: {parse: (x: unknown) => R}): {new(): Pipe<unknown, R>} {
    @injectable()
    class ZodPipeClass implements Pipe<unknown, R> {
        execute(input: unknown, metadata: PipeMetadata): R  {
            try {
                return schema.parse(input);

            } catch (err) {
                if (err instanceof ZodError) {
                    throw new BadRequestHttpResponse(err.issues);
                }

                throw err;
            }
        }
    }

    return ZodPipeClass;
}