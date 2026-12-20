import { Container } from "inversify";
import { useCallback } from "react";
import { ConfirmDeleteResourceDialogViewModelToken, type ConfirmDeletecResourceDialogProps, type ConfirmDeleteResourceDialogViewModel } from "../../view-model-definitions";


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

export function initializeConfirmDeleteResourceDialogViewModel(container: Container) {
    container.bind(ConfirmDeleteResourceDialogViewModelToken).toConstantValue(useConfirmDeleteResourceDialogViewModel);
} 