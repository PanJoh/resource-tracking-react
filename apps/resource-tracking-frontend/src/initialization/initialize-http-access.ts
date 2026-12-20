import { createHttpAccess } from 'axios-http-access';
import type { EventBusInterface } from 'event-bus';
import { httpClient } from '../http';
import { AxiosError } from 'axios';
import type { Container } from 'inversify';
import { DoRequestServiceToken } from '../services/service-definitions';
import { EventBusToken } from '../services/service-definitions';

const httpAccessFactory = (eventBus: EventBusInterface) => createHttpAccess(httpClient, err => {
    if (err instanceof AxiosError && err.status === 401) {
        eventBus.emit('unauth', undefined);
    }
});

export function addHttpAccessToCotainer(container: Container) {
    container.bind(DoRequestServiceToken).toResolvedValue(httpAccessFactory, [
        {
            serviceIdentifier: EventBusToken,
        }
    ]);
}