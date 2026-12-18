import { atom, useAtom } from 'jotai';
import { useMemo } from 'react';


export function useLocalStore<T>(initialValue: T) {
    const localStoreAtom = useMemo(() => atom(initialValue), [initialValue]);
    return useAtom(localStoreAtom);
}