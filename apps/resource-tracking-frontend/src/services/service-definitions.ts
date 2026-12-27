import type { ServiceIdentifier } from "inversify";
import type { Store } from "jotai";
import type { DoRequestService } from "axios-http-access";
import type { CreateResourceRequest, GetResourceResponse, SignUpRequest, UpdateResourceRequest } from "@resource-tracking/dto";
import { createHookServiceIdentifier } from "@panjoh/react-inversify-view-models";
import type { EventBusInterface } from "event-bus";
import type { resourceAtomFacade, ResourceInfo, resourcesAtomFacade, ResourceValueInfo, userAtomFacade } from "jotai-state";

export type UserService = {
    loggedIn: boolean;
    isPending: boolean;
    signingUp: boolean;
    authToken: string | null | undefined;
    login: (credentials: {username: string, password: string}) => void;
    logout: () => void;
    signUp: (request: SignUpRequest) => Promise<void>;
}

export type ReloadResourcesService = {
    start(): void;
    stop(): void;
}

export type ResourceService = {
    resourceInfo: ResourceInfo | null;
    resourceValueInfo: ResourceValueInfo | null;
    resourceLoading: boolean;
    resourceDeleted: boolean | null;
    creatingResource: boolean;
    deletingResource: boolean;
    subscribeToResource: (id: string) => void;
    unsubscribeFromResource: () => void;
    clearResource: () => void;
    updateResourceValue: (addent: number) => void;
    createResource: (resource: CreateResourceRequest) => void;
    updateResource: (resourceUpdate: UpdateResourceRequest) => void;
    deleteResource: (id: string) => void;
}

export type ResourcesService = {
    resources: GetResourceResponse[],
    loading: boolean;
    loadResources: () => void;
};

export type UseReloadResourcesService = () => ReloadResourcesService;
export type UseUserService = () => UserService;
export type UseResourceService = () => ResourceService;
export type UseResourcesService = () => ResourcesService;

export const ReloadResourcesServiceToken = createHookServiceIdentifier<[], ReloadResourcesService>('reload-resources-service-token');
export const UserServiceToken = createHookServiceIdentifier<[], UserService>('user-service-token');
export const ResourceServiceToken = createHookServiceIdentifier<[], ResourceService>('resource-service-token');
export const ResourcesServiceToken = createHookServiceIdentifier<[], ResourcesService>('resources-service-token');
export const EventBusToken = Symbol('event-bus-token') as ServiceIdentifier<EventBusInterface>;
export const JotaiStoreToken = Symbol('jotai-store-token') as ServiceIdentifier<Store>;
export const DoRequestServiceToken = Symbol('do-request-service-token') as ServiceIdentifier<DoRequestService>;
export const ResourcesAtomsToken = Symbol('resources-atoms-token') as ServiceIdentifier<typeof resourcesAtomFacade>;
export const ResourceAtomsToken  = Symbol('resource-atoms-token') as ServiceIdentifier<typeof resourceAtomFacade>;
export const UserAtomsToken = Symbol('user-atoms-token') as ServiceIdentifier<typeof userAtomFacade>;