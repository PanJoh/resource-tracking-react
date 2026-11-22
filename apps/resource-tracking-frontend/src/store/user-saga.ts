import { createAction, type PayloadAction } from "@reduxjs/toolkit";
import { call, put, takeEvery } from "redux-saga/effects";
import { setLoggedIn, setLoggedOut } from "./user-slice";
import { LoginResponseSchema } from '@resource-tracking/dto';


export const LoginAction = createAction<{username: string, password: string}>('user/login');
export const LogoutAction = createAction('user/logout');

async function login(username: string, password: string) {
    const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({username, password}),
        headers: {
            'Content-Type': 'application/json',           
        },
    });

    return await response.json()
}

export function *userSaga() {
    yield takeEvery(LoginAction, loginSaga);
    yield takeEvery(LogoutAction, logoutSaga);
    
}

function *logoutSaga() {
    yield put(setLoggedOut());
    localStorage.removeItem('auth-token')
}

function *loginSaga(action: PayloadAction<{username: string, password: string}>) {
    const credentials = action.payload;
    const response: unknown = yield call(login, 
        credentials.username, credentials.password);

    
    const loginResponse = LoginResponseSchema.parse(response);
    

    localStorage.setItem('auth-token', loginResponse.token);

    yield put(setLoggedIn({
        authToken: loginResponse.token,
    }));
}