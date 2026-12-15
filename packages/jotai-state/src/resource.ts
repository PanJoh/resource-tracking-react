import { atom, useAtom, type Store } from "jotai";
import { type GetResourceResponse, type CreateResourceRequest, type UpdateResourceRequest } from '@resource-tracking/dto';
import { io } from 'socket.io-client';
import { userAtomFacade } from "./user";
import type { DoRequestService } from "axios-http-access";



export type ResourceInfo = {
    id: string;
    name: string;
    unit: string;
}

export type ResourceData = {
    resourceValueInfo: ResourceValueInfo;
    resourceInfo: ResourceInfo;
}

export type ResourceValueInfo = {
    value: number;
    timeStamp: Date;
}


export type ResourceState = {
    resourceInfo: ResourceInfo | null;
    resourceValueInfo: ResourceValueInfo | null;
    creatingResource: boolean;
}

const resourceInfoStateAtom = atom<ResourceInfo | null>(null);
const resourceValueInfoStateAtom = atom<ResourceValueInfo | null>(null);
const resourceLoadingAtomPriv = atom(false);
const resourceDeletedAtomPriv = atom<boolean | null>(null);

const resourceLoadingAtom = atom(get => get(resourceLoadingAtomPriv));

const resourceAtom = atom(
    get => {
        const resourceInfo = get(resourceInfoStateAtom);
        const resourceValueInfo = get(resourceValueInfoStateAtom);

        return {resourceInfo, resourceValueInfo};
    },
);

const resourceValueAtom = atom(
    get => get(resourceValueInfoStateAtom),
);

const resourceInfoAtom = atom(
    get => get(resourceInfoStateAtom)
);

const resourceDeletedAtom = atom(get => get(resourceDeletedAtomPriv));

const opResourceValueInfoAtom = atom(
    get => get(resourceValueInfoStateAtom),
    (get, set, resourceValueInfo: ResourceValueInfo) => {
        const currentValueInfo = get(resourceValueInfoStateAtom);

        if (currentValueInfo == null) {
            set(resourceValueInfoStateAtom, resourceValueInfo);
            return;
        }

        if (resourceValueInfo.timeStamp <= currentValueInfo.timeStamp) {
            return;
        }

        set(resourceValueInfoStateAtom, resourceValueInfo);
    },
);

const clearResourceAtom = atom(
    null,
    (_get, set) => {
        set(resourceValueInfoStateAtom, null);
        set(resourceInfoStateAtom, null);
    },
);

export type ResourceContext = {
    doRequestService: DoRequestService,
    onResourceCreated: () => void;
    onResourceDeleted: () => void;
}

const resourceContext = atom<ResourceContext | null >(null);

const fetchResourceAtom = atom(
    null,
    async (get, set, id: string) => {
        const context = get(resourceContext);
        if (context == null) {
            console.error('Fetch resource was called, but no axios instance was configured');
            return;
        }

        set(resourceLoadingAtomPriv, true);

        const {doRequestService} = context;

        set(clearResourceAtom);

        const doRequestResult = await doRequestService.doRequest(httpClient => httpClient.get<GetResourceResponse>(`/resources/${id}`));
        if (doRequestResult.type === 'response') {
            const response = doRequestResult.result;
            const data = {...response.data, timeStamp: new Date(response.data.timeStamp)};
            const {name, value, timeStamp, unit } = data;
            set(resourceInfoStateAtom, {name, unit, id});
            set(resourceDeletedAtomPriv, false);
            set(opResourceValueInfoAtom, {value, timeStamp});
        }

        set(resourceLoadingAtomPriv, false);
    }
);

const unsubFromResourceHolderAtom = atom<{unsub: () => void} | null>(null);

const unsubFromResourceAtom = atom(
    null,
    (get, set) => {
        const unsubFromResource = get(unsubFromResourceHolderAtom);

        if(unsubFromResource == null) {
            return;
        }

        unsubFromResource.unsub();
        set(unsubFromResourceHolderAtom, null);
    }
);

const subscribeToResourceAtom = atom(
    null,
    (get, set, id: string) => {
        const authToken = get(userAtomFacade.authTokenAtom);

        if (!authToken) {
            return;
        }

        set(fetchResourceAtom, id).catch(err => console.error(err));

        const socket = io(import.meta.env.VITE_SOCKET_IO_URL, {
            extraHeaders: {
                authorization: `Bearer ${authToken}`,
            },
        });

        const valueChangeHandler = (dataJson: string) => {
            const data = JSON.parse(dataJson);
            set(opResourceValueInfoAtom, {value: data.value, timeStamp: new Date(data.timeStamp)});
        }

        const deletedHandler = () => set(resourceDeletedAtomPriv, true);

        socket.on('connect', () => socket.emit('sub-to-resource', id));
        socket.on(`deleted:${id}`, deletedHandler)
        socket.on(`value-change:${id}`, valueChangeHandler);

        set(unsubFromResourceHolderAtom, {unsub: () => {
            socket.off(`value-change:${id}`, valueChangeHandler);
            socket.off(`deleted:${id}`, deletedHandler);
            socket.disconnect();
        }});
    },
);

const updateResourceValueAtom = atom(
    null,
    async (get, _set, addent: number) => {
        const context = get(resourceContext);
        if (context == null) {
            console.error('update resource value called, and no context given');
            return;
        }

        const doRequestService = context.doRequestService;

        const currentResource = get(resourceInfoAtom);

        if (currentResource == null) {
            console.error('update resource value called, and no current resource given');
            return;
        }

        await doRequestService.doRequest(httpClient => httpClient.put(`/resources/${currentResource.id}/value-add`, {
            addent
        }));

    }
);

const updateResourceAtom = atom(
    null,
    async (get, set, id: string, payload: UpdateResourceRequest) => {
        const context = get(resourceContext);

        if (context == null) {
            throw new Error(`Resource update was triggered, but no http client but no context was set`);
        }

        const currentResource = get(resourceInfoAtom);
        
        if (currentResource != null && currentResource.id === id) {
            set(resourceLoadingAtomPriv, true);
        }

        const { doRequestService } = context;

        await doRequestService.doRequest((httpClient) => httpClient.put(`/resources/${id}`, payload));


        if (currentResource != null && currentResource.id === id) {
            set(fetchResourceAtom, id);
        }
    }
)

const creatingResourceAtom = atom(false);
const deletingResourceAtom = atom(false);

const createResourceAtom = atom(
    get => get(creatingResourceAtom),
    async (get, set, resource: CreateResourceRequest) => {
        const context = get(resourceContext);

        if (context == null) {
            console.error(`createResource is triggerd, but no http client was injected`);
            return;
        }

        const { doRequestService } = context;

        set(creatingResourceAtom, true);

        await doRequestService.doRequest(httpClient => httpClient.post('/resources', resource));

        set(creatingResourceAtom, false);

        context.onResourceCreated();  
    },
);

const deleteResourceAtom = atom(
    get => get(deletingResourceAtom),
    async (get, set, id: string) => {
        const context = get(resourceContext);

        if (context == null) {
            console.error(`deleteResource is triggered, but no http client was injected`);
            return
        }

        const { doRequestService } = context;

        set(deletingResourceAtom, true);

        await doRequestService.doRequest(httpClient => httpClient.delete(`/resources/${id}`));

        context.onResourceDeleted();

        set(deletingResourceAtom, false);
    }
)

export function initializeResourceStore(
    store: Store,
    doRequestService: DoRequestService,
    onResourceCreated: () => void,
    onResourceDeleted: () => void,
) {
    store.set(resourceContext, {doRequestService, onResourceCreated, onResourceDeleted});
}

export const resourceAtomFacade = {
    fetchResourceAtom,
    subscribeToResourceAtom,
    unsubFromResourceAtom,
    resourceAtom,
    resourceValueAtom,
    resourceInfoAtom,
    resourceLoadingAtom,
    resourceDeletedAtom,
    updateResourceValueAtom,
    clearResourceAtom,
    createResourceAtom,
    updateResourceAtom,
    deleteResourceAtom,
};

export function useResourceFacade() {
    const [, subscribeToResource] = useAtom(subscribeToResourceAtom);
    const [, fetchResourceAsync] = useAtom(fetchResourceAtom);
    const [, unsubFromResource] = useAtom(unsubFromResourceAtom);
    const [resource] = useAtom(resourceAtom);
    const [resourceValueInfo] = useAtom(resourceValueAtom);
    const [resourceInfo] = useAtom(resourceInfoAtom);

    const fetchResource = (id: string) => fetchResourceAsync(id)
        .catch(err => console.error(err));

    return {
        resource,
        resourceInfo,
        resourceValueInfo,
        subscribeToResource,
        unsubFromResource,
        fetchResource,
    };
}
