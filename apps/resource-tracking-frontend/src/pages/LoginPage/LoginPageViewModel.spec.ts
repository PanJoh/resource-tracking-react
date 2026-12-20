import { renderHook, type RenderHookResult } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { LoginPageViewModel } from '../../view-model-definitions';
import useLoginPageViewModel from './LoginPageViewModel';
import type { UserService } from '../../services/service-definitions';

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock('react-router', async (importOriginal) => {
    const mod = await importOriginal<object>();

    return {
        ...mod,
        useNavigate: () => navigateMock,
    };
});

const userServiceMock: UserService = {
    loggedIn: false,
    isPending: true,
    signingUp: false,
    authToken: undefined,
    login: vi.fn(),
    logout: vi.fn(),
    signUp: vi.fn(),
} 

const useUserServiceMock = () => userServiceMock;

type WrapperProps = {
    useUserService: () => UserService,
}

const useViewModelWrapper = ({useUserService}: WrapperProps) => useLoginPageViewModel(useUserService);

describe('Login Page View Model unit tests', () => {
    let renderHookResult: RenderHookResult<LoginPageViewModel, WrapperProps>;
    
    beforeEach(() => {
        renderHookResult = renderHook(useViewModelWrapper, {
            initialProps: {
                useUserService: useUserServiceMock
            },
        });
    });

    afterEach(() => {
        vi.clearAllMocks();

        userServiceMock.loggedIn = false;
        userServiceMock.authToken = undefined;
        userServiceMock.isPending = true;
        userServiceMock.signingUp = false;
    });
    
    test('should indicate ui not visible and call navigate', () => {
        const vmResult = renderHookResult.result;

        expect(vmResult.current.showLoadingState).toBe(true);
        expect(vmResult.current.show).toBe(true);
        expect(navigateMock).not.toHaveBeenCalled();

        userServiceMock.isPending = false;
        userServiceMock.loggedIn = true;

        renderHookResult.rerender({useUserService: useUserServiceMock});

        expect(vmResult.current.show).toBe(false);
        expect(navigateMock).toHaveBeenCalledWith('/resources');
    });

    test.skip('should indicate to show the ui without calling navigate', () => {
        const vmResult = renderHookResult.result;
        expect(navigateMock).not.toHaveBeenCalled();

        userServiceMock.isPending = false;
        userServiceMock.loggedIn = false;
        renderHookResult.rerender({useUserService: useUserServiceMock});

        expect(vmResult.current.show).toBe(true);
        expect(vmResult.current.showLoadingState).toBe(false);
        expect(navigateMock).not.toHaveBeenCalled();

    });

    test('should navigate after loggedin', () => {
        expect(navigateMock).not.toHaveBeenCalled();

        userServiceMock.isPending = false;
        userServiceMock.loggedIn = false;

        renderHookResult.rerender({useUserService: useUserServiceMock});

        expect(navigateMock).not.toHaveBeenCalled();

        userServiceMock.loggedIn = true;
        
        renderHookResult.rerender({useUserService: useUserServiceMock});

        expect(navigateMock).toHaveBeenCalledWith('/resources');
    });

    test('should not validate username input', () => {
        const vmResult = renderHookResult.result;

        vmResult.current.validateUserName();

        renderHookResult.rerender({useUserService: useUserServiceMock});

        expect(vmResult.current.userInputError).toBe(true);
    });

    test.skip('should not validate password input', () => {
        const vmResult = renderHookResult.result;

        vmResult.current.validatePassword();

        renderHookResult.rerender({useUserService: useUserServiceMock});

        expect(vmResult.current.passwordInputError).toBe(true);
    });

    test('should validate inputs and enable loggin in', () => {
        const vmResult = renderHookResult.result;

        vmResult.current.onPasswordInputChange('password');
        vmResult.current.onUsernameInputChange('test-user');

        renderHookResult.rerender({useUserService: useUserServiceMock});

        vmResult.current.validatePassword();
        vmResult.current.validateUserName();

        renderHookResult.rerender({useUserService: useUserServiceMock});

        expect(vmResult.current.userInputError).toBe(false);
        expect(vmResult.current.passwordInputError).toBe(false);
        expect(vmResult.current.loginEnabled).toBe(true);
    });

    test('should call service login with correct credentials', () => {
        const vmResult = renderHookResult.result;

        vmResult.current.onPasswordInputChange('password');
        vmResult.current.onUsernameInputChange('test-user');

        renderHookResult.rerender({useUserService: useUserServiceMock});

        const loginEnabled = renderHookResult.result.current.loginEnabled;

        expect(loginEnabled).toBe(true);

        vmResult.current.login();

        expect(userServiceMock.login).toHaveBeenCalledWith({username: 'test-user', password: 'password'});
    });
});