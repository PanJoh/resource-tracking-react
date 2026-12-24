import { vi, describe, test, beforeEach, afterEach, expect} from 'vitest';
import { useAppViewModel } from './AppViewModel';
import { renderHook, type RenderHookResult } from '@testing-library/react';
import type { AppViewModel } from '../../view-model-definitions';


const logoutMock = vi.fn();
let loggedInMock = false;
const useUserServiceMock  = vi.fn().mockImplementation(() => ({
    loggedIn: loggedInMock,
    logout: logoutMock,
}));

describe('app view model unit tests', () => {
    let appViewModelRenderResult: RenderHookResult<AppViewModel, unknown>

    beforeEach(() => {
        appViewModelRenderResult = renderHook(() => useAppViewModel(useUserServiceMock));
    });

    afterEach(() => {
        vi.clearAllMocks();
        loggedInMock = false;
    });

    test('should show initial loggedIn', () => {
        const vm = appViewModelRenderResult.result.current;

        const {loggedIn} = vm;

        expect (loggedIn).toBe(false);
    });

    test('should call logout correctly', () => {
        const vm = appViewModelRenderResult.result.current;

        vm.logout();

        expect(logoutMock).toHaveBeenCalledOnce();
    });

    test('should show logout after change', () => {
        loggedInMock = true;
        appViewModelRenderResult.rerender();

        const { loggedIn} = appViewModelRenderResult.result.current;

        expect(loggedIn).toBe(true);
    });

    test('should handle correctly', () => {
        const vmResult = appViewModelRenderResult.result;

        vmResult.current.handleDrawerClose();

        appViewModelRenderResult.rerender();

        expect(vmResult.current.mobileOpen).toBe(false);

        vmResult.current.handleDrawerToggle();

        appViewModelRenderResult.rerender();

        expect(vmResult.current.mobileOpen).toBe(false);

        vmResult.current.handleDrawerTransitionEnd();

        appViewModelRenderResult.rerender();

        vmResult.current.handleDrawerToggle();

        appViewModelRenderResult.rerender();

        expect(vmResult.current.mobileOpen).toBe(true);
    });
});