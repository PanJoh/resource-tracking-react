import { createHookServiceIdentifier } from "@panjoh/react-inversify-view-models";
import { Container } from "inversify";
import { useCallback } from "react";

export type ConfirmDeletecResourceDialogProps = {
    open: boolean;
    onClose: (decision: 'confirm' | 'cancel') => void;
}

export type ConfirmDeleteResourceDialogViewModel = {
    onConfirm: () => void;
    onCancel: () => void;
}

export function useConfirmDeleteResourceDialogViewModel(
    {onClose}: ConfirmDeletecResourceDialogProps,
): ConfirmDeleteResourceDialogViewModel {
    const onConfirm = useCallback(() => {
        onClose('confirm');
    }, [onClose]);

    const onCancel = useCallback(() => {
        onClose('cancel');
    }, [onClose]);

    return {
        onConfirm,
        onCancel,
    };
}

export const ConfirmDeleteResourceDialogViewModelToken = createHookServiceIdentifier<
    [ConfirmDeletecResourceDialogProps],
    ConfirmDeleteResourceDialogViewModel
>('confirm-delete resource view model')

export function initializeConfirmDeleteResourceDialogViewModel(container: Container) {
    container.bind(ConfirmDeleteResourceDialogViewModelToken).toConstantValue(useConfirmDeleteResourceDialogViewModel);
} 