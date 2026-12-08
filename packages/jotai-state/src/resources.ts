import { type ResourcesPayload } from '@resource-tracking/dto';
import { atom, useAtom, type Store } from 'jotai';
import { Axios } from 'axios';

const resourcesStateAtom = atom<ResourcesPayload>([]);
const resourcesLoadingStateAtom = atom(false);

const resourcesAtom = atom(
    get => get(resourcesStateAtom),
);

const resourcesLoadingAtom = atom(
    get => get(resourcesLoadingStateAtom),
);

const setResourcesLoadingAtom = atom(
    null,
    (_get, set, loading: boolean) => set(resourcesLoadingStateAtom, loading),
);

const setResourcesAtom = atom(
    null,
    (_get, set, resources: ResourcesPayload) => {
        set(resourcesStateAtom, resources);
        set(resourcesLoadingStateAtom, false);
    },
);

const clearResourcesAtom = atom(
    null,
    (_get, set) => {
        set(resourcesStateAtom, []);
        set(resourcesLoadingStateAtom, false);
    },
);

const resourcesContextAtom = atom<{httpClient: Axios} | null>(null);

export function initializeResourcesStore(store: Store, httpClient: Axios) {
    store.set(resourcesContextAtom, {httpClient});
}

const loadResourcesAtom = atom(
    null,
    async (get, set) => {
        const context = get(resourcesContextAtom);
        if (context == null) {
            console.error('Loading resources was initiated, but no axios instance was initialized');
            return;
        }

        const {httpClient} = context;

        set(resourcesLoadingStateAtom, true);

        const response = await httpClient.get<ResourcesPayload>('/resources');
        set(setResourcesAtom, response.data);
    }
);

export const resourcesAtomFacade = {
    resourcesAtom,
    resourcesLoadingAtom,
    loadResourcesAtom,
    clearResourcesAtom,
};

export function useResourcesFacade() {
    const [resources] = useAtom(resourcesAtom);
    const [resourcesLoading] = useAtom(resourcesLoadingAtom);
    const [, loadResourcesAsync] = useAtom(loadResourcesAtom);

    const loadResources = () => loadResourcesAsync()
        .catch(err => console.error(err));

    return {
        resources,
        resourcesLoading,
        loadResources,
    };
}