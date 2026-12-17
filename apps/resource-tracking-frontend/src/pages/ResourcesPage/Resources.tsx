import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Link } from "react-router";
import { CreateResourceDialog } from '../../components/resource/CreateResourceDialog';
import { Box, Button, CircularProgress } from '@mui/material';
import { red } from '@mui/material/colors'; 
import { useViewModel } from '@panjoh/react-inversify-view-models';
import { ResourcesViewModelToken } from '../../view-model-definitions';
import { ConfirmDeleteResourceDialog } from '../../components/resource/ConfirmDeleteResourceDialog';
import { Delete } from '@mui/icons-material';

function useResourcesViewModel() {
    return useViewModel(ResourcesViewModelToken);
}

export function Resources() {
    const vm = useResourcesViewModel();

    if (vm == null) {
        return <></>
    }

    type ResourceType = (typeof vm.resources)[number];

    const columns: GridColDef<ResourceType>[] = [
        {
            field: 'name',
            headerName: "Name",
            width: 150,
            renderCell: (params) =>
                <Link to={`/resources/${params.id}`}>{params.value}</Link>
        },
        {
            field: 'value',
            headerName: 'value',
            width: 90,
            valueGetter: (_value, row) => `${row.value} ${row.unit}`
        },
        {
            field: 'ops',
            headerName: '',
            renderCell: (params) => ( 
                <Box sx={{width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
                    <Button sx={{color: red[900]}} onClick={() => vm.onDeleteResource(`${params.id}`)}><Delete /></Button>
                </Box>
            ),
        }
    ]


    const showSpinner = vm.showLoadingIndicator;

    const content = (
        <>
            <CreateResourceDialog open={vm.showCreateResourceView} onClose={vm.onCreateResourceViewFinished} />
            <ConfirmDeleteResourceDialog open={vm.showConfirmDeleteResourceView} onClose={vm.onConfirmDeleteResourceViewFinished} />
            <Box component="div" sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'start',
                alignItems: 'center',
                height: '100%',
                width: '100%',
                'overflowY': 'auto',
                'overflowX': 'auto',
            }}>
                <Box component="div" sx={{width: '100%', maxWidth: '520px', paddingTop: 2}}>
                    <Button onClick={() => vm.onCreateResource()}>Create Resource</Button> 
                    <DataGrid
                        rows={vm.resources}
                        columns={columns}
                        sx={{marginTop: 1, width: '100%'}}
                        pageSizeOptions={[10, 25, 50, 100]}/>
                </Box>
            </Box>
        </>
    )

    const spinner = (
        <Box component="div" sx={{height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <CircularProgress aria-label='loading...' />
        </Box>
    );

    return showSpinner
        ? spinner
        : content;
    
}