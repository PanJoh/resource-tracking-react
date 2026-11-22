import { createAction } from "@reduxjs/toolkit";
import { take } from "redux-saga/effects";

export const TestAction1 = createAction('test/test-1');
export const TestAction2 = createAction('test/test-2');

export function *testSaga() {
    yield take(TestAction1);
    while (true) {
        yield take(TestAction2);
        console.log('got test 2');
    }
}