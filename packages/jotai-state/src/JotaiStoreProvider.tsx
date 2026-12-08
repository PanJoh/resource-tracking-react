import { type Store, Provider } from "jotai"
import { type ReactNode } from "react"
import { initialize } from './initialize.js';
import axios, { Axios } from 'axios';
 
export type JotaiStoreProviderProps = {
    store: Store,
    httpClient: Axios,
    children: ReactNode | ReactNode[],
};


export function JotaiStoreProvider({store, children, httpClient}: JotaiStoreProviderProps) {
    initialize(store, httpClient);

    return (
        <Provider store={store}>
            {children}
        </Provider>
    );
}