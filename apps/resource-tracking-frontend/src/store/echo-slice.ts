import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type EchoState = {
    message: string | null;
    subscribed: boolean;
}

const initialEchoState: EchoState = {
    message: null,
    subscribed: false,
}

export const echoSlice = createSlice({
    name: 'echo',
    initialState: initialEchoState,
    reducers: {
        setEchoMessage: (state, action: PayloadAction<string>) => {
            state.message = action.payload;
        },
        setSubscribedToEcho: state => {
            state.subscribed = true;
        },
        unsetSubribedToEcho: state => {
            state.subscribed = false;
        }
    },
    selectors: {
        selectEchoMessage: state => state.message,
        selectSubscribedToEcho: state => state.subscribed,
    }
});

export const { setEchoMessage, setSubscribedToEcho, unsetSubribedToEcho } = echoSlice.actions;
export const { selectEchoMessage, selectSubscribedToEcho } = echoSlice.selectors;

