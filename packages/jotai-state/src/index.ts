import { createStore } from 'jotai';

export {
    resourceAtomFacade,
    useResourceFacade,
    type ResourceInfo,
    type ResourceValueInfo
} from './resource.js';
export {userAtomFacade, useUserService, type UserState} from './user.js';
export {resourcesAtomFacade, useResourcesFacade,  } from './resources.js'
export { JotaiStoreProvider } from './JotaiStoreProvider.js';

export { initialize } from './initialize.js';

export const store = createStore();