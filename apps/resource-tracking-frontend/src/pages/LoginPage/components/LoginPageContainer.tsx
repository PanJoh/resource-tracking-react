import { styled } from '@mui/material';
import type { ReactNode } from 'react';

const LoginPageContainerDiv = styled('div')(() => ({
    containerType: 'size',
    height: '100%'
}));

const LoginFormContainerDiv = styled('div')(() => ({
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    alignItems: 'center',
    justifyContent: 'center',
    '@container (height > 345px)': {
        justifyContent: 'normal',
        paddingTop: '100px',
    },
}));

export default function LoginPageContainer({children}: {children: ReactNode | ReactNode[]}) {
    return (
        <LoginPageContainerDiv>
            <LoginFormContainerDiv>
                {children}
            </LoginFormContainerDiv>
        </LoginPageContainerDiv>
    );
}
