import { Container } from 'inversify';
import { addJotaiToContainer } from './initialize-jotai';
import { addEventBusToContainer } from '../services/event-bus';
import { addUserServiceToContainer } from '../services/user.service';
import { addResourceServiceToContainer } from '../services/resource.service';
import { INITIALIZE_TOKEN } from './initialize-definitions';
import { addHttpAccessToCotainer } from './initialize-http-access';
import { addResourcesServiceToContainer } from '../services/resources.service';
import { addReloadResourcesServiceToContainer } from '../services/reload-resources.service';
import { addUnauthHandlerToContainer } from '../services/unauth-handler';

const container = new Container();

addHttpAccessToCotainer(container);
addJotaiToContainer(container);
addEventBusToContainer(container);
addUserServiceToContainer(container);
addResourceServiceToContainer(container);
addResourcesServiceToContainer(container);
addReloadResourcesServiceToContainer(container);
addUnauthHandlerToContainer(container);

function initialize() {
    const initializers = container.getAll(INITIALIZE_TOKEN);

    for (const initializer of initializers) {
        initializer();
    }
}



export {
    container,
    initialize,
}
