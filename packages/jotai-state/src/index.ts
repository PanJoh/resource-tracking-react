import { createStore } from 'jotai';
import type { resourceAtomFacade } from './resource.js';
import type { resourcesAtomFacade } from './resources.js';
import type { userAtomFacade } from './user.js';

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

export type ResourceAtoms = typeof resourceAtomFacade;
export type ResourcesAtoms = typeof resourcesAtomFacade;
export type UserAtoms = typeof userAtomFacade;