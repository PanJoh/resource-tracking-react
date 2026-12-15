import { Button, FormControl, styled, type Theme } from '@mui/material';
import { useId } from 'react';
import AppOutlinedInput from '../../../components/app-custom/AppOutlinedInput';
import AppInputLabel from '../../../components/app-custom/AppInputLabel';
import { Link } from 'react-router';

function loginFormBorderColor(theme: Theme) {
    if (theme.vars != null) {
        return {borderColor: `rgba(${theme.vars.palette.common.onBackgroundChannel} / 0.23)`}
    }

    return {
        ...theme.applyStyles('dark', {
            borderColor: theme.palette.common.white,
        }),
        ...theme.applyStyles('light', {
            borderColor: theme.palette.common.black,
        }),
    }
}

const LoginFormControls = styled('div')(({theme}) => ({
    padding: theme.spacing(1),
    borderWidth: '1px',
    borderStyle: 'solid',
    ...loginFormBorderColor(theme),
    borderRadius: '5px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    alignItems: 'center',
    justifyContent: 'center',
}));

type LoginFormInputProps = {
    value: string;
    id: string;
    error: boolean;
    label: string;
    type?: string;
    onChange: (value: string) => void;
    onBlur: () => void;
}

function LoginFormInput({
    value,
    id,
    error,
    label,
    type = 'text',
    onChange,
    onBlur
}: LoginFormInputProps) {
    return (
        <AppOutlinedInput 
            size="small"
            type={type}
            label={label}
            error={error}
            id={id}
            value={value}
            onChange={e => onChange(e.target.value)}
            onBlur={onBlur}/>
    );
}

export type LoginFormProps = {
    userInputError: boolean;
    passwordInputError: boolean;
    username: string;
    password: string;
    loginEnabled: boolean;
    validateUserName: () => void;
    validatePassword: () => void,
    onUsernameInputChange: (value: string) => void;
    onPasswordInputChange: (value: string) => void;
    login: () => void;
}

export function LoginForm({
    userInputError,
    passwordInputError,
    username,
    password,
    loginEnabled,
    validateUserName,
    validatePassword,
    onUsernameInputChange,
    onPasswordInputChange,
    login,
}: LoginFormProps) {
    const userNameId = useId();
    const passwordId = useId();

    return ( 
        <LoginFormControls>
            <FormControl variant="outlined">
                <AppInputLabel
                    size="small"
                    variant="outlined"
                    error={userInputError}
                    htmlFor={`${userNameId}-input`}>
                    Username
                </AppInputLabel>
                <LoginFormInput 
                    id={`${userNameId}-input`}
                    value={username}
                    label="Username"
                    error={userInputError}
                    onChange={onUsernameInputChange}
                    onBlur={validateUserName}/>
            </FormControl>
            <FormControl variant="outlined">
                <AppInputLabel
                    size="small"
                    variant="outlined"
                    error={passwordInputError}
                    htmlFor={`${passwordId}-input`}>
                    Password
                </AppInputLabel>
                <LoginFormInput 
                    id={`${passwordId}-input`}
                    type="password"
                    value={password}
                    label="Password"
                    error={passwordInputError}
                    onChange={onPasswordInputChange}
                    onBlur={validatePassword}/>
            </FormControl>
            <Button onClick={login} disabled={!loginEnabled}>Login</Button>
            <Link to="/sign-up">Sign Up</Link>
        </LoginFormControls>
    );
}