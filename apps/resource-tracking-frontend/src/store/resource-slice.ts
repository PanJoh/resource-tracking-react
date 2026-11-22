import { createSlice, type PayloadAction } from "@reduxjs/toolkit";


export type ResourceInfo = {
    id: string;
    name: string;
    unit: string;
};

export type ResourceValueInfo = {
    value: number;
    timeStamp: Date;
}

export type Resource = ResourceInfo & ResourceValueInfo;

export type ResourceState = {
    resourceInfo: ResourceInfo | null;
    resourceValueInfo: ResourceValueInfo | null;
}

export type SetResourceValuePayload = {
    value: number;
    timeStamp: Date;
}

export const resourceSlice = createSlice({
    name: 'resource',
    initialState: {
        resourceInfo: null,
        resourceValueInfo: null,
    } as ResourceState,
    reducers: {
        setResource: (state, action: PayloadAction<Resource>) => {
            const resource = action.payload;
            state.resourceInfo = {
                id: resource.id,
                name: resource.name,
                unit: resource.unit,
            };

            state.resourceValueInfo = {
                value: resource.value,
                timeStamp: resource.timeStamp,
            };
        },
        setResrouceValue: (state, action: PayloadAction<SetResourceValuePayload>) => {
            state.resourceValueInfo = action.payload;
        },
        clearResource: state => {
            state.resourceInfo = null;
            state.resourceValueInfo = null;
        }
    },
    selectors: {
        selectResource: state => state.resourceInfo,
        selectResourceValue: state => state?.resourceValueInfo,
    },
});

export const { selectResource, selectResourceValue } = resourceSlice.selectors;
export const { setResource, clearResource, setResrouceValue } = resourceSlice.actions;