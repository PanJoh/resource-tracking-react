import { useCallback, useRef, useSyncExternalStore } from "react";

export type EventBusInterface = {
    on: <T>(event: string, handler: ((data: T) => void) | (() => void)) => void;
    off: <T>(event: string, handler: ((data: T) => void) | (() => void)) => void;
    emit: <T>(event: string, data?: T) => void;
}

type EventBus = EventBusInterface & {
    eventMap: Map<string, Set<(data: unknown) => void>>
}

function onEvent(this: EventBus, event: string, handler: () => void): void;
function onEvent<T>(this: EventBus, event: string, handler: (data: T) => void): void;
function onEvent<T>(this: EventBus, event: string, handler: (data?: T) => void) 
{
    let listeners = this.eventMap.get(event);
    if (listeners == null) {
        listeners = new Set();
        this.eventMap.set(event, listeners);
    }

    listeners.add(handler as unknown as (data: unknown) => void);
}

function offEvent(this: EventBus, event: string, handler: () => void): void;
function offEvent<T>(this: EventBus, event: string, handler: (data: T) => void): void;
function offEvent<T>(this: EventBus, event: string, handler: (data?: T) => void) {
    let listeners = this.eventMap.get(event);
    if (listeners == null) {
        return;
    }

    listeners.delete(handler as unknown as (data: unknown) => void);
}

function emitEvent<T>(this: EventBus, event: string, data?: T) {
    let listeners = this.eventMap.get(event);
    if (listeners == null) {
        return;
    }

    for (const listener of listeners) {
        listener(data);
    }
}

export function createEventBus():  EventBusInterface {
    const eventBus: EventBus = {
        eventMap: new Map(),
        on: onEvent,
        off: offEvent,
        emit: emitEvent,
    };

    return eventBus;
}

export function useEventBusForEvent<T>(eventBus: EventBusInterface, event: string) {
    const valueRef = useRef<T | null>(null);


    const subscribe = useCallback((subscriber: () => void) => {
        const handler = (value: T) => {
            valueRef.current = value;
            subscriber();
        };
        eventBus.on(event, handler);
        return () => eventBus.off(event, handler);
    }, []);

    const get = useCallback(() => valueRef.current, []);

    return useSyncExternalStore(subscribe, get);
}
