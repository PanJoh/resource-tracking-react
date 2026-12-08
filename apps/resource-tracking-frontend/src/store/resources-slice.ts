import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ResourcesPayload } from "@resource-tracking/dto";

type ResourcesState = {
    loading: boolean;
    resources: ResourcesPayload;
}

export const resourcesSlice = createSlice({
    name: 'resources',
    initialState: {
        loading: false,
        resources: [],
    } as ResourcesState,
    reducers: {
        setResources: (state, action: PayloadAction<ResourcesPayload>) => {
            state.resources = action.payload;
            state.loading = false;
        },
        clearResources: () => ({
            loading: false,
            resources: [],
        }),
        setResourcesLoading: (state) => {
            state.loading = true;
        },
        unsetResourcesLoading: (state) => {
            state.loading = false;
        }
    },
    selectors: {
        selectResources: state => state.resources,
        selectResourcesLoading: state => state.loading,
    },
});

export const { selectResources, selectResourcesLoading } = resourcesSlice.selectors;
export const { setResources, clearResources, setResourcesLoading, unsetResourcesLoading} = resourcesSlice.actions;