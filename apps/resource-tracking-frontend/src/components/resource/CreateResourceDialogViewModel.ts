import type { CreateResourceRequest } from "@resource-tracking/dto";
import type { Container } from "inversify";
import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { CreateResourceDialogViewModelToken } from "../../view-model-definitions";

export type CreateResourceDialogProps = {
    open: boolean;
    onClose: (resource?: CreateResourceRequest) => void;
    forUpdate?: boolean;
    clearOnClose?: boolean;
    initialValues?: CreateResourceRequest;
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

export function useCreateResourceDialogViewModel({onClose, clearOnClose = true, initialValues}: CreateResourceDialogProps) {
    const [name, setName] = useState(initialValues ? initialValues.name : '');
    const [unit, setUnit] = useState(initialValues ? initialValues.unit : '');
    const [value, setValue] = useState(initialValues ? initialValues.value.toString() : '0');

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

    const updateValues = useEffectEvent((resource: CreateResourceRequest) => {
        setName(resource.name);
        setUnit(resource.unit);
        setValue(resource.value.toString());
    })

    useEffect(() => {
        if (initialValues) {
            queueMicrotask(() => updateValues(initialValues));
        }
    }, [initialValues]);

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
