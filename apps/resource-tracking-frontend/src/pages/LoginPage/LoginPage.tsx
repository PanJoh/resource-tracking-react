import { useViewModel } from "@panjoh/react-inversify-view-models";
import { LoginForm } from "./components/LoginForm";
import LoginPageContainer from "./components/LoginPageContainer";
import { LoginPageViewModelToken } from "../../view-model-definitions";


function useLoginPageViewModel() {
    return useViewModel(LoginPageViewModelToken);
}

export function LoginPage() {
    const vm = useLoginPageViewModel();

    if (vm == null) {
        return <></>
    }

    if (!vm.initialized) {
        return <></>
    }

    return (
        <LoginPageContainer>
            <LoginForm {...vm}/>
        </LoginPageContainer>
    )

}