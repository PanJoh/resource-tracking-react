import { useViewModel } from "@panjoh/react-inversify-view-models";
import { SignUpViewModelToken } from "../../view-model-definitions";
import { Box, Button, CircularProgress, FormControl, InputLabel, OutlinedInput } from "@mui/material";
import { useId } from "react";

function useSignUpViewModel() {
    return useViewModel(SignUpViewModelToken);
}

export function SignUpPage() {
    const { 
        username,
        password,
        repeatedPassword,
        displayName,
        firstName,
        familyName,
        email,
        inputsValid,
        signingUp,
        initialized,
        setUsername,
        setPassword,
        setRepeatedPassword,
        setDisplayName,
        setFirstName,
        setFamilyName,
        setEmail,
        signUp
    } = useSignUpViewModel();

    const usernameInputId = useId();
    const passwordInputId = useId();
    const repeatedPasswordInputId = useId();
    const displayNameInputId = useId();
    const firstNameInputId = useId();
    const familyNameInputId = useId();
    const emailInputId = useId();

    if (!initialized) {
        return <></>
    }

    if (signingUp) {
        return  (
            <Box component="div" sx={{
                height: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                <CircularProgress aria-label='signing-up...' />
            </Box>
        );
    }

    return (
        <Box component="div" sx={{
            height: '100%',
            boxSizing: 'border-box',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            paddingTop: 4, gap: 4,
            alignItems: 'center'
        }}>
          <FormControl>
            <InputLabel htmlFor={usernameInputId}>Username</InputLabel>
            <OutlinedInput 
                id={usernameInputId}
                onChange={e => setUsername(e.target.value)}
                value={username}
                label="Username"/>
          </FormControl>  
          <FormControl>
            <InputLabel htmlFor={passwordInputId}>Password</InputLabel>
            <OutlinedInput 
                type="password"
                id={passwordInputId}
                onChange={e => setPassword(e.target.value)}
                value={password}
                label="Password"/>
          </FormControl>  
          <FormControl>
            <InputLabel htmlFor={repeatedPasswordInputId}>Repeat Password</InputLabel>
            <OutlinedInput
                type="password"
                id={repeatedPasswordInputId}
                onChange={e => setRepeatedPassword(e.target.value)}
                value={repeatedPassword}
                label="Repeat Password"/>
          </FormControl>  
          <FormControl>
            <InputLabel htmlFor={displayNameInputId}>Display Name</InputLabel>
            <OutlinedInput 
                id={displayNameInputId}
                onChange={e => setDisplayName(e.target.value)}
                value={displayName}
                label="Display Name"/>
          </FormControl>  
          <FormControl>
            <InputLabel htmlFor={firstNameInputId}>First Name</InputLabel>
            <OutlinedInput 
                id={firstNameInputId}
                onChange={e => setFirstName(e.target.value)}
                value={firstName}
                label="First Name"/>
          </FormControl>  
          <FormControl>
            <InputLabel htmlFor={familyNameInputId}>Family Name</InputLabel>
            <OutlinedInput 
                id={familyNameInputId}
                onChange={e => setFamilyName(e.target.value)}
                value={familyName}
                label="Family Name"/>
          </FormControl>  
          <FormControl>
            <InputLabel htmlFor={emailInputId}>Email</InputLabel>
            <OutlinedInput 
                id={emailInputId}
                onChange={e => setEmail(e.target.value)}
                value={email}
                label="Email"/>
          </FormControl>
          <Box component="div">
            <Button onClick={signUp} disabled={!inputsValid}>Sign Up</Button>
          </Box>
        </Box>
    )
}