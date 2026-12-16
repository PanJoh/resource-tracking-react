import { renderHook, type RenderHookResult } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { LoginPageViewModel } from './LoginPageViewModel';
import useLoginPageViewModel from './LoginPageViewModel';
import type { UserService } from '../../view-model-definitions';

const navigateMock = vi.hoisted(() => vi.fn());

const scheduleAsync = () => new Promise<void>(resolve => setTimeout(resolve, 0));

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
    
    test('should not get initialized and call navigate', () => {
        let initialized = renderHookResult.result.current.initialized;

        expect(initialized).toBe(false);

        userServiceMock.isPending = false;
        userServiceMock.loggedIn = true;

        expect(navigateMock).not.toHaveBeenCalled();
        expect(initialized).toBe(false);

        renderHookResult.rerender({useUserService: useUserServiceMock});

        initialized = renderHookResult.result.current.initialized;

        expect(navigateMock).toHaveBeenCalledWith('/resources');
        expect(initialized).toBe(false);
    });

    test('should initialize without calling navigate', async () => {
        userServiceMock.isPending = false;
        userServiceMock.loggedIn = false;

        renderHookResult.rerender({useUserService: useUserServiceMock});

        await scheduleAsync();

        renderHookResult.rerender({useUserService: useUserServiceMock});

        const { initialized } = renderHookResult.result.current;

        expect(initialized).toBe(true);
        expect(navigateMock).not.toHaveBeenCalled();
    });

    test('should navigate after loggedin', async () => {
        userServiceMock.isPending = false;
        userServiceMock.loggedIn = false;

        renderHookResult.rerender({useUserService: useUserServiceMock});

        await scheduleAsync();

        expect(navigateMock).not.toHaveBeenCalled();

        userServiceMock.loggedIn = true;
        
        renderHookResult.rerender({useUserService: useUserServiceMock});

        expect(navigateMock).toHaveBeenCalledWith('/resources');
    });

    test('should not validate username input', () => {
        const validateUserName = renderHookResult.result.current.validateUserName;

        validateUserName();

        renderHookResult.rerender({useUserService: useUserServiceMock});

        const userInputError = renderHookResult.result.current.userInputError;

        expect(userInputError).toBe(true);
    });

    test('should not validate password input', () => {
        const validatePassword = renderHookResult.result.current.validatePassword;

        validatePassword();

        renderHookResult.rerender({useUserService: useUserServiceMock});

        const passwordInputError = renderHookResult.result.current.passwordInputError;

        expect(passwordInputError).toBe(true);
    });

    test('should validate inputs and enable loggin in', () => {
        const onPasswordInputChange = renderHookResult.result.current.onPasswordInputChange;
        const onUsernameInputChange = renderHookResult.result.current.onUsernameInputChange;

        onPasswordInputChange('password');
        onUsernameInputChange('test-user');

        renderHookResult.rerender({useUserService: useUserServiceMock});

        const validatePassword = renderHookResult.result.current.validatePassword;
        const validateUserName = renderHookResult.result.current.validateUserName;

        validatePassword();
        validateUserName();

        renderHookResult.rerender({useUserService: useUserServiceMock});

        const userInputError = renderHookResult.result.current.userInputError;
        const passwordInputError = renderHookResult.result.current.passwordInputError;
        const loginEnabled = renderHookResult.result.current.loginEnabled;

        expect(userInputError).toBe(false);
        expect(passwordInputError).toBe(false);
        expect(loginEnabled).toBe(true);
    });

    test('should call service login with correct credentials', () => {
        const onPasswordInputChange = renderHookResult.result.current.onPasswordInputChange;
        const onUsernameInputChange = renderHookResult.result.current.onUsernameInputChange;

        onPasswordInputChange('password');
        onUsernameInputChange('test-user');

        renderHookResult.rerender({useUserService: useUserServiceMock});

        const loginEnabled = renderHookResult.result.current.loginEnabled;

        expect(loginEnabled).toBe(true);

        renderHookResult.result.current.login();

        expect(userServiceMock.login).toHaveBeenCalledWith({username: 'test-user', password: 'password'});

    })
});