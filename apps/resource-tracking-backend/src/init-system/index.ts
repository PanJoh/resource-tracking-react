import { Container, injectable, type Newable } from 'inversify';
import 'reflect-metadata';

const InitHandlerToken = Symbol('init-handler-token');

export interface IInitHandler {
    initialize(): void | Promise<void>;
}

export function InitHandler() {
    return (target: NewableFunction) => {
        injectable()(target);
        Reflect.defineMetadata(InitHandlerToken, 'init', target);
    }
}

export function bindInitHandler(initHandler: Newable<IInitHandler>, container: Container) {
    container.bind<IInitHandler>(InitHandlerToken).to(initHandler);
}

export async function initialize(container: Container) {
    const handlers = container.getAll<IInitHandler>(InitHandlerToken);
    
    for (const handler of handlers) {
        await Promise.try(() => handler.initialize());
    }
}