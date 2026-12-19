import { renderHook, type RenderHookResult } from '@testing-library/react';
import { createStore, type Store, Provider } from 'jotai';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { useLocalStore } from '.';
import type { ReactNode } from 'react';

 

describe('local store unit tests', () => {
    let store: Store;
    let renderHookResult: RenderHookResult<[number, (newValue: number) => void], number>;

    function Wrapper({children}: {children: ReactNode}) {
        return (
            <Provider store={store}>{children}</Provider>
        );
    }

    beforeEach(() => {
        store = createStore();
        renderHookResult = renderHook(useLocalStore, {
            wrapper: Wrapper,
            initialProps: 0
        });
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    test('should return the initial value', () => {
        const [value] = renderHookResult.result.current;
        expect(value).toBe(0);
    });

    test('should update to new value', () => {
        const [, set] = renderHookResult.result.current;
        set(20);

        renderHookResult.rerender(0);

        const [value, ] = renderHookResult.result.current;

        expect(value).toBe(20);
    });
});