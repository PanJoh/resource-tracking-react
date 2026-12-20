import { createEventBus } from "event-bus";
import type { Container } from "inversify";
import { EventBusToken } from "./service-definitions";

export function addEventBusToContainer(container: Container) {
    const eventBus = createEventBus();

    container.bind(EventBusToken).toConstantValue(eventBus);

    return eventBus;
}