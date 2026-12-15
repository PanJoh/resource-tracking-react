import { Box, Button, Dialog, DialogTitle, FormControl, InputLabel, OutlinedInput } from "@mui/material";
import { useViewModel } from "@panjoh/react-inversify-view-models";
import { useId } from "react";
import { CreateResourceDialogViewModelToken } from "../../view-model-definitions";
import type { CreateResourceDialogProps } from "./CreateResourceDialogViewModel";


function useCreateResourceDialogViewModel(props: CreateResourceDialogProps) {
    return useViewModel(CreateResourceDialogViewModelToken, props);
}

export function CreateResourceDialog(props: CreateResourceDialogProps) {
    const vm = useCreateResourceDialogViewModel(props);
    const nameId = useId();
    const valueId = useId();
    const unitId = useId();

    const { open, forUpdate } = props;

    if (vm == null) {
        return <></>
    }

    const actionButtonText = forUpdate ? 'Update' : 'Create';
    const title = forUpdate ? 'Update Resource' : 'Create Resource';

    return (
        <Dialog onClose={() => vm.abort()} open={open}>
            <DialogTitle>{title}</DialogTitle>
            <Box component="div" sx={{display: 'flex', flexDirection: 'column'}}>
                <FormControl>
                    <InputLabel htmlFor={`${nameId}-input`}>Name</InputLabel>
                    <OutlinedInput 
                        id={`${nameId}-input`}
                        onChange={e => vm.onNameChange(e.target.value)}
                        value={vm.name}
                        label="Name"/>
                </FormControl>
                <FormControl>
                    <InputLabel htmlFor={`${valueId}-input`}>Value</InputLabel>
                    <OutlinedInput 
                        id={`${valueId}-input`}
                        onChange={e => vm.onValueChange(e.target.value)}
                        onBlur={vm.onValueEditDone}
                        value={vm.value}
                        label="Value"/>
                </FormControl>
                <FormControl>
                    <InputLabel htmlFor={`${unitId}-input`}>Unit</InputLabel>
                    <OutlinedInput 
                        id={`${unitId}-input`}
                        onChange={e => vm.onUnitChange(e.target.value)}
                        value={vm.unit}
                        label="Unit"/>
                </FormControl>
                <Button disabled={!vm.canCreateResource} onClick={vm.onCreateResource}>{actionButtonText}</Button>
            </Box>
        </Dialog>
    );
}