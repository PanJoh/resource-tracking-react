import { createEventBus, type EventBusInterface } from "event-bus";
import type { Container, ServiceIdentifier } from "inversify";

export const EventBusToken = Symbol('event-bus-token') as ServiceIdentifier<EventBusInterface>;

export function initializeEventBus(container: Container) {
    const eventBus = createEventBus();

    container.bind(EventBusToken).toConstantValue(eventBus);

    return eventBus;
}