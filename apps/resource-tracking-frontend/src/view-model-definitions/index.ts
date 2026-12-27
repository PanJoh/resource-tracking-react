import { createHookServiceIdentifier } from "@panjoh/react-inversify-view-models";
import type { CreateResourceRequest, ResourcesPayload, UpdateResourceRequest } from "@resource-tracking/dto";
import type { ResourceInfo, ResourceValueInfo } from "jotai-state";

export type LoginPageViewModel = {
    onUsernameInputChange: (value: string) => void;
    onPasswordInputChange: (value: string) => void;
    validateUserName: () => void;
    validatePassword: () => void;
    login: () => void;
    showLoadingState: boolean;
    show: boolean;
    username: string;
    password: string;
    userInputError: boolean;
    passwordInputError: boolean;
    loginEnabled: boolean;
}

export type AppViewModel = {
    loggedIn: boolean;
    mobileOpen: boolean;
    handleDrawerClose: () => void;
    handleDrawerTransitionEnd: () => void;
    handleDrawerToggle: () => void;
    logout: () => void;
}

export type CreateResourceDialogViewModel = {
    onNameChange: (name: string) => void;
    onUnitChange: (unit: string) => void;
    onValueChange: (value: string) => void;
    onValueEditDone: () => void;
    onCreateResource:() => void;
    abort: () => void;
    canCreateResource: boolean;
    name: string;
    unit: string;
    value: string;
}

export type CreateResourceDialogProps = {
    open: boolean;
    onClose: (resource?: CreateResourceRequest) => void;
    forUpdate?: boolean;
    clearOnClose?: boolean;
    initialValues?: CreateResourceRequest;
}

export type ResourceViewModel = {
    updateResourceValue: (addent: number) => void;
    resourceValueInfo: ResourceValueInfo | null;
    onUpdateResourceDialogClosed: (resource?: UpdateResourceRequest) => void;
    onUpdateResource: () => void;
    resourceInfo: ResourceInfo | null;
    resourceDeleted: boolean | null;
    showUpdateResourceDialog: boolean;
    loading: boolean;
    updateResourceInitialValues: UpdateResourceRequest;
}

export type useResourceViewModelHook = () => ResourceViewModel;

export type ResourcesViewModel = {
    initialized: boolean;
    resources: ResourcesPayload;
    showCreateResourceView: boolean;
    showConfirmDeleteResourceView: boolean;
    showLoadingIndicator: boolean;
    onCreateResource: () => void;
    onDeleteResource: (id: string) => void;
    onCreateResourceViewFinished: (resource?: CreateResourceRequest) => void;
    onConfirmDeleteResourceViewFinished: (decision: 'cancel' | 'confirm') => void;
}

export type ConfirmDeletecResourceDialogProps = {
    open: boolean;
    onClose: (decision: 'confirm' | 'cancel') => void;
}

export type ConfirmDeleteResourceDialogViewModel = {
    onConfirm: () => void;
    onCancel: () => void;
}

export const ConfirmDeleteResourceDialogViewModelToken = createHookServiceIdentifier<
    [ConfirmDeletecResourceDialogProps],
    ConfirmDeleteResourceDialogViewModel
>('confirm-delete resource view model');

export type SignUpViewModel = {
    username: string;
    password: string;
    repeatedPassword: string;
    firstName: string;
    familyName: string;
    displayName: string;
    email: string;
    inputsValid: boolean;
    signingUp: boolean;
    initialized: boolean;
    setUsername: (value: string) => void;
    setPassword: (value: string) => void;
    setRepeatedPassword: (value: string) => void;
    setFirstName: (value: string) => void;
    setFamilyName: (value: string) => void;
    setDisplayName: (value: string) => void;
    setEmail: (value: string) => void; 
    signUp: () => Promise<void>;
}

export type LoggedInGuardViewModel = {
    loggedIn: boolean;
};


export const LoggedInGuardViewModelToken = createHookServiceIdentifier<[], LoggedInGuardViewModel>('logged-in-guard-view-model');
export const LoginPageViewModelToken = createHookServiceIdentifier<[], LoginPageViewModel>('login-page-vm-token');
export const AppViewModelToken = createHookServiceIdentifier<[], AppViewModel>('app-vm-token');
export const CreateResourceDialogViewModelToken = 
    createHookServiceIdentifier<[CreateResourceDialogProps], CreateResourceDialogViewModel>('create-resourc-dialog-vm-token');
export const ResourceViewModelToken = createHookServiceIdentifier<[], ResourceViewModel>('resource-vm-token');
export const ResourcesViewModelToken = createHookServiceIdentifier<[], ResourcesViewModel>('resources-vm-token');
export const SignUpViewModelToken = createHookServiceIdentifier<[], SignUpViewModel>('sign-up-vm-token');
