import type { CreateResourceRequest } from "@resource-tracking/dto";
import type { Container } from "inversify";
import { useCallback, useState } from "react";
import { CreateResourceDialogViewModelToken } from "../../view-model-definitions";

export type CreateResourceDialogProps = {
    open: boolean;
    onClose: (resource?: CreateResourceRequest) => void
    clearOnClose?: boolean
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

function validateValues(name: string, unit: string, value: string) {
    return Boolean(name && unit && !isNaN(+value));
}

export function useCreateResourceDialogViewModel({onClose, clearOnClose = true}: CreateResourceDialogProps) {
    const [name, setName] = useState('');
    const [unit, setUnit] = useState('');
    const [value, setValue] = useState('0');

    const handleDataOnClose = useCallback(() => {
        if (clearOnClose) {
            setName('');
            setUnit('');
            setValue('');
        }
    }, [clearOnClose]);

    const onCreateResource = useCallback(() => {
        const closeParams = {name, unit, value: +value};
        handleDataOnClose();
        onClose(closeParams);
    }, [handleDataOnClose, onClose, name, unit, value]);

    const abort = useCallback(() => {
        handleDataOnClose();
        onClose();
    }, [handleDataOnClose, onClose]);

    const canCreateResource = validateValues(name, unit, value);

    const onValueEditDone = useCallback(() => {
        if (!value) {
            setValue('0');
        }
    }, [value]);

    return {
        onNameChange: setName,
        onUnitChange: setUnit,
        onValueChange: setValue,
        onValueEditDone,
        onCreateResource,
        abort,
        canCreateResource,
        name,
        unit,
        value,
    };
}


export function initializeCreateResourceDialogViewModel(container: Container) {
    container.bind(CreateResourceDialogViewModelToken).toConstantValue(useCreateResourceDialogViewModel);
}
