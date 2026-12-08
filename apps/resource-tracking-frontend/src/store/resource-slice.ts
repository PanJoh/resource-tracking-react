import { createSlice, type PayloadAction } from "@reduxjs/toolkit";


export type ResourceInfo = {
    id: string;
    name: string;
    unit: string;
};

export type ResourceValueInfoPayload = {
    value: number;
    timeStamp: Date;
}

export type ResourcePayload = ResourceInfo & ResourceValueInfoPayload;

export type ResourceValueInfo = {
    value: number;
    timeStamp: string;
}

export type ResourceState = {
    resourceInfo: ResourceInfo | null;
    resourceValueInfo: ResourceValueInfo | null;
    creatingNewResource: boolean;
}

export type SetResourceValuePayload = {
    value: number;
    timeStamp: Date;
}

function isTimeStampBigger(timeStamp: Date, resourceValueInfo: ResourceValueInfo) {
    return timeStamp > new Date(resourceValueInfo.timeStamp);
}

export const resourceSlice = createSlice({
    name: 'resource',
    initialState: {
        resourceInfo: null,
        resourceValueInfo: null,
        creatingNewResource: false,
    } as ResourceState,
    reducers: {
        setResource: (state, action: PayloadAction<ResourcePayload>) => {
            const resource = action.payload;
            state.resourceInfo = {
                id: resource.id,
                name: resource.name,
                unit: resource.unit,
            };

            if (state.resourceValueInfo == null || isTimeStampBigger(resource.timeStamp, state.resourceValueInfo)) {
                state.resourceValueInfo = {
                    value: resource.value,
                    timeStamp: resource.timeStamp.toISOString(),
                };
            }
        },
        setResrouceValue: (state, action: PayloadAction<SetResourceValuePayload>) => {
            if (state.resourceValueInfo == null) {
                state.resourceValueInfo = {
                    ...action.payload,
                    timeStamp: action.payload.timeStamp.toISOString(),
                }
            }

            if (isTimeStampBigger(action.payload.timeStamp, state.resourceValueInfo)) {
                state.resourceValueInfo = {
                    ...action.payload,
                    timeStamp: action.payload.timeStamp.toISOString(),
                }
            }
        },
        clearResource: state => {
            state.resourceInfo = null;
            state.resourceValueInfo = null;
        },
        setCreatingNewResource: (state) => {
            state.creatingNewResource = true;
        },
        unsetCreatingNewResource: (state) => {
            state.creatingNewResource = false;
        },
    },
    selectors: {
        selectResource: state => state.resourceInfo,
        selectResourceValue: state => state?.resourceValueInfo,
        selectCreatingNewResource: state => state.creatingNewResource,
    },
});

export const { selectResource, selectResourceValue, selectCreatingNewResource } = resourceSlice.selectors;
export const { setResource, clearResource, setResrouceValue, setCreatingNewResource, unsetCreatingNewResource } = resourceSlice.actions;