import type { Container } from "inversify";
import { UserServiceToken, type UserService } from "../../services/service-definitions.ts";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useLocalStore } from "../../lib/local-store/index.ts";
import { SignUpViewModelToken, type SignUpViewModel } from "../../view-model-definitions/index.ts";

export const signUpViewModelFactory = (useUserService: () => UserService) => (): SignUpViewModel => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [repeatedPassword, setRepeatedPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [familyName, setFamilyName] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [initialized, setInitialized] = useLocalStore(false);
    const initRef = useRef(true);
    
    const { signingUp, signUp: signUpPriv, loggedIn, isPending } = useUserService();

    const inputsValid = Boolean(
        username && 
        password && 
        (password === repeatedPassword) && 
        familyName && 
        firstName && 
        displayName && 
        email
    );

    useEffect(() => {
        if (!initRef.current) {
            return;
        }

        if (isPending) {
            return;
        }


        initRef.current = false;

        if (loggedIn) {
            navigate('/');
            return;
        }

        setInitialized(true);
    }, [isPending, loggedIn, navigate,setInitialized])

    const signUp = useCallback(async () => {
        if (!inputsValid) {
            return;
        }

        try {
            await signUpPriv({
                username,
                password,
                firstName,
                familyName,
                displayName,
                email,
            });

            navigate('/login');
        } catch (err) {
            console.error(err);
        }
    }, [signUpPriv, username, displayName, firstName, familyName, email, password, inputsValid, navigate])


    return {
        username,
        password,
        repeatedPassword,
        firstName,
        familyName,
        displayName,
        email,
        signingUp,
        inputsValid,
        initialized,
        setUsername,
        setPassword,
        setRepeatedPassword,
        setFamilyName,
        setFirstName,
        setDisplayName,
        setEmail,
        signUp,
    }
}

export function initializeSignUpViewModel(container: Container) {
    container.bind(SignUpViewModelToken).toResolvedValue(signUpViewModelFactory, [
        {
            serviceIdentifier: UserServiceToken,
        },
    ]);
}