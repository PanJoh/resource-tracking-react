import { createStore } from 'jotai';

export {
    resourceAtomFacade,
    useResourceFacade,
    type ResourceInfo,
    type ResourceValueInfo
} from './resource.js';
export {userAtomFacade, type UserState} from './user.js';
export {resourcesAtomFacade, useResourcesFacade } from './resources.js'

export { initializeJotaiStore } from './initialize.js';

export const jotaiStore = createStore();