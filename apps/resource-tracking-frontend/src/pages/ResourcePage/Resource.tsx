import { useCallback,  useState } from "react";
import { Box, Button, FormControl, styled } from "@mui/material";
import AppTextField from "../../components/app-custom/AppTextField";
import { ResourceViewModelToken } from "../../view-model-definitions";
import { useViewModel } from "@panjoh/react-inversify-view-models";
import { red } from "@mui/material/colors";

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
    [theme.breakpoints.down(406)]: {
        fontSize: '1.7rem',
    },
    [theme.breakpoints.down(336)]: {
        fontSize: '1.5rem',
    }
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
    
    if (vm == null) {
        return <></>
    }

    const deleted = vm.resourceDeleted || false;

    return !vm.loading &&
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
                    <Title>Resource {vm.resourceInfo!.name}</Title>
                    <Box component="div" sx={{padding: 1}}>
                        <Text>
                            {vm.resourceValueInfo!.value} {vm.resourceInfo!.unit}
                        </Text>
                        <Text>
                            at {formatTimeStamp(vm.resourceValueInfo?.timeStamp)}
                        </Text>
                    </Box>
                    <Box component="div" sx={{padding: 2}}>
                        <Box component="div">
                            <FormControl>
                                <AppTextField
                                    type="number"
                                    label="Update Value"
                                    defaultValue={0}
                                    size="small"
                                    value={addentTxt}
                                    onChange={e => setAddentTxt(e.target.value)}
                                    onBlur={(e) => onAddentBlur(e.target.value)}/>
                            </FormControl>
                            <Button disabled={deleted} onClick={() => vm.updateResourceValue(+addentTxt)}>Update</Button>
                        </Box>
                    </Box>
                </Box>
                {deleted && <ResourcDeletedBanner />}
            </Box>
}