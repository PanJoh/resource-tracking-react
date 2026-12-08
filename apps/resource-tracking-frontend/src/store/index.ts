import { configureStore } from '@reduxjs/toolkit';
import { echoSlice } from './echo-slice';
import createSagaMiddleware from 'redux-saga';
import { echoSaga } from './echo-saga';
import { userSlice } from './user-slice';
import { all, spawn } from 'redux-saga/effects';
import { createUserSaga } from './user-saga';
import { testSaga } from './test-saga';
import { createResourceSaga } from './resource-saga';
import { httpClient } from '../http';
import { resourceSlice } from './resource-slice';
import { resourcesSlice } from './resources-slice';
import { createResourcesSaga } from './resources-saga';
import { store as jotaiStore } from 'jotai-state';

const resourceSaga = createResourceSaga(httpClient, jotaiStore);
const resourcesSaga = createResourcesSaga(httpClient);
const userSaga = createUserSaga(jotaiStore);

function *rootSaga() {
    yield all([
        spawn(echoSaga),
        spawn(userSaga),
        spawn(testSaga),
        spawn(resourceSaga),
        spawn(resourcesSaga),
    ]);
}

const sagaMiddleware = createSagaMiddleware();
const store = configureStore({
    reducer: {
        echo: echoSlice.reducer,
        user: userSlice.reducer,
        resource: resourceSlice.reducer,
        resources: resourcesSlice.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(sagaMiddleware),
});

sagaMiddleware.run(rootSaga);


export {
    store,
}