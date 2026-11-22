import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type UserState = {
    authToken: string | null;
    loggedIn: boolean;
}

export type SetLoggedInPayload = {
    authToken: string;
}

export const userSlice = createSlice({
    name: 'user',
    initialState: () => {
        const authToken = localStorage.getItem('auth-token');
        return {
            authToken,
            loggedIn: authToken != null,
        };
    },
    reducers: {
        setLoggedIn: (state, action: PayloadAction<SetLoggedInPayload>) => {
            state.loggedIn = true;
            state.authToken = action.payload.authToken;
        }, 
        setLoggedOut: state => {
            state.authToken = null;
            state.loggedIn = false;
        }
    },
    selectors: {
        selectAuthToken: state => state.authToken,
        selectLoggedIn: state => state.loggedIn,
    },
});

export const { setLoggedIn, setLoggedOut } = userSlice.actions;
export const { selectAuthToken, selectLoggedIn } = userSlice.selectors;