import { type ResourcesViewModel } from "../pages/ResourcesPage/ResourcesViewModel";
import { type ResourceViewModel} from "../pages/ResourcePage/ResourceViewModel";
import { type CreateResourceDialogProps, type CreateResourceDialogViewModel } from "../components/resource/CreateResourceDialogViewModel";
import { type AppViewModel } from "../components/app/AppViewModel";
import type { LoginPageViewModel } from "../pages/LoginPage/LoginPageViewModel";
import { createHookServiceIdentifier } from "@panjoh/react-inversify-view-models";
import type { ResourceService } from "../services/resource.service";
import type { ResourcesService } from "../services/resources.service";
import type { SignUpRequest } from "@resource-tracking/dto";

export type UserService = {
    loggedIn: boolean;
    isPending: boolean;
    signingUp: boolean;
    authToken: string | null | undefined;
    login: (credentials: {username: string, password: string}) => void;
    logout: () => void;
    signUp: (request: SignUpRequest) => Promise<void>;
}

export type UseUserService = () => UserService;
export type UseResourceService = () => ResourceService;
export const UserServiceToken = createHookServiceIdentifier<[], UserService>('user-service-token');
export const ResourceServiceToken = createHookServiceIdentifier<[], ResourceService>('resource-service-token');
export const ResourcesServiceToken = createHookServiceIdentifier<[], ResourcesService>('resources-service-token');
export const LoginPageViewModelToken = createHookServiceIdentifier<[], LoginPageViewModel>('login-page-vm-token');
export const AppViewModelToken = createHookServiceIdentifier<[], AppViewModel>('app-vm-token');
export const CreateResourceDialogViewModelToken = 
    createHookServiceIdentifier<[CreateResourceDialogProps], CreateResourceDialogViewModel>('create-resourc-dialog-vm-token');
export const ResourceViewModelToken = createHookServiceIdentifier<[], ResourceViewModel>('resource-vm-token');
export const ResourcesViewModelToken = createHookServiceIdentifier<[], ResourcesViewModel>('resources-vm-token');
