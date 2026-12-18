import { useViewModel } from "@panjoh/react-inversify-view-models";
import { LoginForm } from "./components/LoginForm";
import LoginPageContainer from "./components/LoginPageContainer";
import { LoginPageViewModelToken } from "../../view-model-definitions";
import { Box, CircularProgress } from "@mui/material";


function useLoginPageViewModel() {
    return useViewModel(LoginPageViewModelToken);
}

export function LoginPage() {
    const vm = useLoginPageViewModel();

    if (vm == null || !vm.show) {
        return <></>
    }

    const spinner = (
        <Box component="div" sx={{height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <CircularProgress aria-label='loading...' />
        </Box>
    );

    if (vm.showLoadingState) {
        return spinner;
    }

    return (
        <LoginPageContainer>
            <LoginForm {...vm}/>
        </LoginPageContainer>
    )

}