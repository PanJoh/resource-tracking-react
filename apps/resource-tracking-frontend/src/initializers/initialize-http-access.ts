import { createHttpAccess } from 'axios-http-access';
import type { EventBusInterface } from 'event-bus';
import { httpClient } from '../http';
import { AxiosError } from 'axios';


export function initializeHttpAccess(eventBus: EventBusInterface) {
    return createHttpAccess(httpClient, err => {
        if (err instanceof AxiosError && err.status === 401) {
            eventBus.emit('unauth', undefined);
        }
    });
}