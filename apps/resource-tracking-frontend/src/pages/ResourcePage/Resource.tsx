import { useCallback,  useState } from "react";
import { Box, Button, FormControl, styled } from "@mui/material";
import AppTextField from "../../components/app-custom/AppTextField";
import { ResourceViewModelToken } from "../../view-model-definitions";
import { useViewModel } from "@panjoh/react-inversify-view-models";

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
}));

const Text = styled('div')(({theme}) => ({
    ...theme.typography.body1,
    backgroundColor: (theme.vars || theme).palette.background.default,
    fontSize: '1.0rem',
}));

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

    return !vm.loading &&
            <Box component="div" sx={{height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'start', alignItems: 'center'}}>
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
                            <Button onClick={() => vm.updateResourceValue(+addentTxt)}>Update</Button>
                        </Box>
                    </Box>
                </Box>
            </Box>
}