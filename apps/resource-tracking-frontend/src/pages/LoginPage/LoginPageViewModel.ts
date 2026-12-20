import { useNavigate } from "react-router";
import { useCallback, useEffect, useState } from "react";
import { LoginPageViewModelToken, type LoginPageViewModel} from "../../view-model-definitions";
import { UserServiceToken, type UseUserService } from '../../services/service-definitions';
import type { Container } from "inversify";

export const createLoginPageViewModel = (userService: UseUserService) => () => useLoginPageViewModel(userService); 

export function initializeLoginPageViewModel(container: Container) {
    container.bind(LoginPageViewModelToken).toResolvedValue(
        createLoginPageViewModel,
        [
            {
                serviceIdentifier: UserServiceToken,
            },
        ],
    )
}


export default function useLoginPageViewModel(useUserService: UseUserService): LoginPageViewModel {
    const navigate = useNavigate();
    const {loggedIn, login, isPending} = useUserService();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [userInputError, setUserInputError] = useState(false);
    const [passwordInputError, setPasswordInputError] = useState(false);
    
    const onUsernameInputChange = useCallback((value: string) => {
        setUsername(value);
        if (value) {
            setUserInputError(false);
        }
    }, []);

    const onPasswordInputChange = useCallback((value: string) => {
        setPassword(value);
        if (value) {
            setPasswordInputError(false);
        }
    }, []);

    const validateUserName = useCallback(() => {
        if (!username) {
            setUserInputError(true);
        }
    }, [username]);

    const validatePassword = useCallback(() => {
        if (!password) {
            setPasswordInputError(true)
        }
    }, [password]);

    const onLogin = useCallback(() => {
        if (!password || !username) {
            return;
        }

        login({username, password});
    }, [password, username, login]);

    const loginEnabled = Boolean(username && password);

    useEffect(() => {
        if (loggedIn) {
            navigate('/resources');
        }
    }, [loggedIn, navigate]);

    const showLoadingState = isPending;
    const show = !loggedIn;

    return {
        onUsernameInputChange,
        onPasswordInputChange,
        validateUserName,
        validatePassword,
        login: onLogin,
        showLoadingState,
        show,
        username,
        password,
        userInputError,
        passwordInputError,
        loginEnabled,
    }    
}