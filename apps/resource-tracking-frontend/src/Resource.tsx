import { useCallback, useEffect, useRef, useState } from "react";
import { selectResource, selectResourceValue } from "./store/resource-slice";
import { useDispatch, useSelector } from "react-redux";
import { AddToResourceValueAction, LoadResourceAction, SubscribeToResourceAction, UnsubscribeFromResourceAction } from "./store/resource-saga";
import { useParams } from "react-router";
//import { useParams } from "react-router";

type Resource = {
    name: string;
    unit: string;
    value: number;
    timeStamp: Date;
}

export default function Resource() {
    const params = useParams();
    const [addentTxt, setAddentTxt] = useState('0');
    const loadRef = useRef(false);
    const resourceInfo = useSelector(selectResource);
    const resourceValueInfo = useSelector(selectResourceValue);
    const dispatch = useDispatch();

    const resourceId: string = params.id!;
    const addent = +addentTxt;

    const updateResourceValue = useCallback(() => {
        dispatch(AddToResourceValueAction(addent));
    }, [addent, dispatch]);

    const onAddentBlur = useCallback((value: string) => {
        if (+value === 0) {
            setAddentTxt('0');
        }
    }, []);
    
    useEffect(() => {
        queueMicrotask(() => {
            if (loadRef.current) {
                return;
            }

            loadRef.current = true;
            dispatch(SubscribeToResourceAction(resourceId));
            dispatch(LoadResourceAction(resourceId));
        });
    }, [dispatch, resourceId]);

    useEffect(() => {
        return () => {
            dispatch(UnsubscribeFromResourceAction());
        };
    }, [dispatch]);

    return resourceInfo &&
            <div className="resource-container">
                <h2>Resource {resourceInfo.name}</h2>
                <div className="resource-value-container">
                    <div className="resource-value">
                        {resourceValueInfo?.value} {resourceInfo.unit}
                    </div>
                    <div className="resource-time-stamp">
                        at {resourceValueInfo?.timeStamp.toLocaleDateString()}
                    </div>
                </div>
                <div className="resource-update-form">
                    <div className="addent">
                        <input 
                            type="number"
                            value={addentTxt}
                            onChange={e => setAddentTxt(e.target.value)}
                            onBlur={e => onAddentBlur(e.target.value)} />
                        <button onClick={updateResourceValue}>Update</button>
                    </div>
                </div>
            </div>
}