import { atom, useAtom } from 'jotai';
import { useState, useSyncExternalStore } from 'react';


export function useLocalStore<T>(initialValue: T) {
    const [localStoreAtom] = useState(() => atom(initialValue));
    return useAtom(localStoreAtom);
}

function createLocalStore<T>(initialValue: T) {
    let value = initialValue;
    let listener: (() => void) | null = null;

    const subscribe = (subscriber: () => void) => {
        listener = subscriber;
        return () => {
            listener = null;
        };
    }

    const get = () => value;

    const set = (newValue: T) => {
        value = newValue;
        listener?.();
    }

    return {
        get,
        set,
        subscribe,
    };
}

export function useLocalStoreExp<T>(initialValue: T) {
    const [localStore] = useState(() => createLocalStore(initialValue));

    const value = useSyncExternalStore(localStore.subscribe, localStore.get);

    return [value, localStore.set];
}