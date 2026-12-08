import { createAction, type PayloadAction } from "@reduxjs/toolkit";
import { takeEvery } from "redux-saga/effects";
import { type Store as JotaiStore } from 'jotai';
import { userAtomFacade } from 'jotai-state';


export const LoginAction = createAction<{username: string, password: string}>('user/login');
export const LogoutAction = createAction('user/logout');

// async function login(username: string, password: string) {
//     const response = await fetch('http://localhost:3000/api/auth/login', {
//         method: 'POST',
//         body: JSON.stringify({username, password}),
//         headers: {
//             'Content-Type': 'application/json',           
//         },
//     });

//     return await response.json()
// }

export function createUserSaga(store: JotaiStore) {
    return function *userSaga() {
        yield takeEvery(LoginAction, loginSaga, store);
        yield takeEvery(LogoutAction, logoutSaga, store);
    }
}

// export function *userSaga() {
//     yield takeEvery(LoginAction, loginSaga);
//     yield takeEvery(LogoutAction, logoutSaga);
// }

function logoutSaga(store: JotaiStore) {
    store.set(userAtomFacade.logoutAtom);
}

function loginSaga(store: JotaiStore, action: PayloadAction<{username: string, password: string}>) {
    store.set(userAtomFacade.loginAtom, action.payload);
}

// function *loginSaga(action: PayloadAction<{username: string, password: string}>) {
//     const credentials = action.payload;
//     const response: unknown = yield call(login, 
//         credentials.username, credentials.password);

    
//     const loginResponse = LoginResponseSchema.parse(response);
    

//     localStorage.setItem('auth-token', loginResponse.token);

//     yield put(setLoggedIn({
//         authToken: loginResponse.token,
//     }));
// }