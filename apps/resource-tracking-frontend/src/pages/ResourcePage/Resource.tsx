import { useCallback,  useState } from "react";
import { Box, Button, CircularProgress, FormControl, styled } from "@mui/material";
import { Edit } from '@mui/icons-material';
import AppTextField from "../../components/app-custom/AppTextField";
import { ResourceViewModelToken } from "../../view-model-definitions";
import { useViewModel } from "@panjoh/react-inversify-view-models";
import { red } from "@mui/material/colors";
import { CreateResourceDialog } from "../../components/resource/CreateResourceDialog";

function useResourceViewModel() {
    return useViewModel(ResourceViewModelToken);
}

type Resource = {
    name: string;
    unit: string;
    value: number;
    timeStamp: Date;
}

function formatTimeStamp(timeStamp?: Date) {
    if (timeStamp == null) {
        return null;
    }


    return `${timeStamp.toLocaleDateString()} - ${timeStamp.toLocaleTimeString()}`
}

const Title = styled('div')(({theme}) => ({
    ...theme.typography.subtitle1,
    backgroundColor: (theme.vars || theme).palette.background.default,
    fontSize: '2rem',
    [theme.breakpoints.down(445)]: {
        fontSize: '1.95rem',
    },
    [theme.breakpoints.down(435)]: {
        fontSize: '1.9rem',
    },
    [theme.breakpoints.down(426)]: {
        fontSize: '1.85rem',
    },
    [theme.breakpoints.down(416)]: {
        fontSize: '1.8rem',
    },
    [theme.breakpoints.down(407)]: {
        fontSize: '1.75rem',
    },
    [theme.breakpoints.down(397)]: {
        fontSize: '1.7rem',
    },
    [theme.breakpoints.down(388)]: {
        fontSize: '1.65rem',
    },
    [theme.breakpoints.down(378)]: {
        fontSize: '1.6rem',
    },
    [theme.breakpoints.down(370)]: {
        fontSize: '1.55rem',
    },
    [theme.breakpoints.down(359)]: {
        fontSize: '1.5rem',
    },
    [theme.breakpoints.down(350)]: {
        fontSize: '1.45rem',
    },
    [theme.breakpoints.down(340)]: {
        fontSize: '1.4rem',
    },
    [theme.breakpoints.down(331)]: {
        fontSize: '1.35rem',
    },
    [theme.breakpoints.down(321)]: {
        fontSize: '1.3rem',
    },
    [theme.breakpoints.down(312)]: {
        fontSize: '1.25rem',
    },
    [theme.breakpoints.down(302)]: {
        fontSize: '1.2rem',
    },
}));

const Text = styled('div')(({theme}) => ({
    ...theme.typography.body1,
    backgroundColor: (theme.vars || theme).palette.background.default,
    fontSize: '1.0rem',
}));


function ResourcDeletedBanner() {
    return (
        <Box 
            component="div"
            sx={{
                position: 'absolute',
                left: 0,
                top: 0,
                height: '100%',
                width: '100%',
                background: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                <Box 
                    component='div'
                    sx={{
                        padding: 4,
                        border: '1px solid black',
                        borderRadius: 2,
                        backgroundColor: 'white',
                        color: red[900],
                    }}>
                        The resource was deleted
                </Box>
        </Box>
    )

}

export default function Resource() {
    const vm = useResourceViewModel();

    const [addentTxt, setAddentTxt] = useState('0');


    const onAddentBlur = useCallback((value: string) => {
        if (+value === 0) {
            setAddentTxt('0');
        }
    }, []);

    const onToggleAddentSign = useCallback(() => {
        let addentNumber = +addentTxt;
        addentNumber *= -1
        setAddentTxt(addentNumber.toString());
    }, [addentTxt])
    
    if (vm == null) {
        return <></>
    }

    const deleted = Boolean(vm.resourceDeleted)

    const spinner = (
        <Box component="div" sx={{height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <CircularProgress aria-label='loading...' />
        </Box>
    );
    

    const content = (
            <>
                <CreateResourceDialog 
                    onClose={vm.onUpdateResourceDialogClosed} 
                    open={vm.showUpdateResourceDialog}
                    initialValues={vm.updateResourceInitialValues}
                    forUpdate={true}
                />
                <Box 
                    component="div"
                    sx={{
                        position: 'relative',
                        height: '100%',
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'start',
                        alignItems: 'center'
                    }}>
                    <Box component="div">
                        <Title>Resource {vm.resourceInfo?.name} <Button onClick={vm.onUpdateResource}><Edit /></Button></Title>
                        <Box component="div" sx={{padding: 1}}>
                            <Text>
                                {vm.resourceValueInfo?.value} {vm.resourceInfo?.unit}
                            </Text>
                            <Text>
                                at {formatTimeStamp(vm.resourceValueInfo?.timeStamp)}
                            </Text>
                        </Box>
                        <Box component="div" sx={{padding: 2}}>
                            <Box 
                                component="div"
                                sx={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'center',
                                }}>
                                <FormControl sx={{
                                    minWidth: 127
                                }}>
                                    <AppTextField
                                        type="number"
                                        label="Update Value"
                                        defaultValue={0}
                                        size="small"
                                        value={addentTxt}
                                        onChange={e => setAddentTxt(e.target.value)}
                                        onBlur={(e) => onAddentBlur(e.target.value)}/>
                                </FormControl>
                                <Box 
                                    component="div"
                                    sx={{
                                        display: 'flex',
                                        flexWrap: 'nowrap',
                                    }}
                                >
                                    <Button disabled={deleted} onClick={onToggleAddentSign}>+/-</Button>
                                    <Button disabled={deleted} onClick={() => vm.updateResourceValue(+addentTxt)}>Update</Button>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                    {deleted && <ResourcDeletedBanner />}
                </Box>
            </>
        );

        return vm.loading ?
            spinner :
            content;
}