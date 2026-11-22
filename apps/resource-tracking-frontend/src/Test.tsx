import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { TestAction1, TestAction2 } from "./store/test-saga";

export default function Test() {
    const dispatch = useDispatch();

    const dispatchTest1 = useCallback(() => dispatch(TestAction1()), [dispatch]);
    const dispatchTest2 = useCallback(() => dispatch(TestAction2()), [dispatch]);

    return (
        <div>
            <button onClick={dispatchTest1}>Dispatch Test 1</button>
            <button onClick={dispatchTest2}>Dispatch Test 2</button>
        </div>
    )
}