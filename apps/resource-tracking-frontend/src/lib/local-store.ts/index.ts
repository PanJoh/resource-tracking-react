import { useCallback, useRef, useSyncExternalStore } from 'react';

type LocalStoreInternal<T> = {
    listener: (() => void) | null;
    current: T
}

export function useLocalStore<T>(initialValue: T) {
    const localStoreInternalRef = useRef<LocalStoreInternal<T>>({
        listener: null,
        current: initialValue,
    })

    const set = useCallback((value: T) => {
        const localStoreInternal = localStoreInternalRef.current;
        localStoreInternal.current = value;

        if (localStoreInternal.listener) {
            localStoreInternal.listener();
        }
    }, []);

    const value = useSyncExternalStore(subscribe => {
        const localStoreInternal = localStoreInternalRef.current;
        localStoreInternal.listener = subscribe;
        return () => localStoreInternal.listener = null;
    }, () => localStoreInternalRef.current.current);

    return [value, set] as [T, (value: T) => void];
}