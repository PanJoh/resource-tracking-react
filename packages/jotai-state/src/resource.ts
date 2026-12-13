import { atom, useAtom, type Store } from "jotai";
import { type GetResourceResponse, type CreateResourceRequest } from '@resource-tracking/dto';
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

const resourceContext = atom<{doRequestService: DoRequestService, onResourceCreated: () => void} | null >(null);

const fetchResourceAtom = atom(
    null,
    async (get, set, id: string) => {
        const context = get(resourceContext);
        if (context == null) {
            console.error('Fetch resource was called, but no axios instance was configured');
            return;
        }

        const {doRequestService} = context;

        set(clearResourceAtom);

        const doRequestResult = await doRequestService.doRequest(httpClient => httpClient.get<GetResourceResponse>(`/resources/${id}`));
        if (doRequestResult.type === 'response') {
            const response = doRequestResult.result;
            const data = {...response.data, timeStamp: new Date(response.data.timeStamp)};
            const {name, value, timeStamp, unit } = data;
            set(resourceInfoStateAtom, {name, unit, id});
            set(opResourceValueInfoAtom, {value, timeStamp});
        }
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

        socket.on('connect', () => socket.emit('sub-to-resource', id));
        socket.on(`value-change:${id}`, valueChangeHandler);

        set(unsubFromResourceHolderAtom, {unsub: () => {
            socket.off(`value-change:${id}`, valueChangeHandler);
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

const creatingResourceAtom = atom(false);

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
        context.onResourceCreated();  
    },
);

export function initializeResourceStore(store: Store, doRequestService: DoRequestService, onResourceCreated: () => void) {
    store.set(resourceContext, {doRequestService, onResourceCreated});
}

export const resourceAtomFacade = {
    fetchResourceAtom,
    subscribeToResourceAtom,
    unsubFromResourceAtom,
    resourceAtom,
    resourceValueAtom,
    resourceInfoAtom,
    updateResourceValueAtom,
    clearResourceAtom,
    createResourceAtom,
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
