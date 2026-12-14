import { useViewModel } from "@panjoh/react-inversify-view-models";
import { 
    type ConfirmDeletecResourceDialogProps,
    ConfirmDeleteResourceDialogViewModelToken
} from "./ConfirmDeleteResourceDialogVieModel";
import { Box, Button, Dialog } from "@mui/material";
import { red } from "@mui/material/colors";

function useConfirmDeleteResourceDailogViewModel(props: ConfirmDeletecResourceDialogProps) {
    return useViewModel(ConfirmDeleteResourceDialogViewModelToken, props);
}

export function ConfirmDeleteResourceDialog(props: ConfirmDeletecResourceDialogProps) {
    const { onConfirm, onCancel } = useConfirmDeleteResourceDailogViewModel(props);

    return <Dialog open={props.open} onClose={onCancel}>
        <Box 
            component="div"
            sx={{
                padding: 1,
                border: '1px solid black'
            }}>
           <Box component="div">
                Do you really want to delete the resource
            </Box>
            <Box 
            component="div"
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    width: '100%'
                }}>
                <Box
                    component="div"
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        width: '100%',
                        maxWidth: 150,
                    }}>
                    <Button sx={{color: red[900]}} onClick={onConfirm}>Delete</Button>
                    <Button onClick={onCancel}>Cancel</Button>
                </Box>
            </Box>
        </Box>
    </Dialog>
}
