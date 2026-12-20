import type { DoRequestService } from 'axios-http-access';
import type { EventBusInterface } from 'event-bus';
import type { Container } from 'inversify';
import type { Store } from 'jotai';
import { initializeJotaiStore, jotaiStore} from 'jotai-state';
import { DoRequestServiceToken, JotaiStoreToken } from '../services/service-definitions';
import { INITIALIZE_TOKEN } from './initialize-definitions';
import { EventBusToken } from '../services/service-definitions';

export const initializeJotai = (
    doRequestService: DoRequestService,
    eventBus: EventBusInterface,
    store: Store,
) => () => {
    initializeJotaiStore(store, doRequestService, eventBus);
}

export function addJotaiToContainer(container: Container) {
    container.bind(JotaiStoreToken).toConstantValue(jotaiStore)
    container.bind(INITIALIZE_TOKEN).toResolvedValue(initializeJotai, [
        {
            serviceIdentifier: DoRequestServiceToken
        },
        {
            serviceIdentifier: EventBusToken,
        },
        {
            serviceIdentifier: JotaiStoreToken,
        }
    ]);
}