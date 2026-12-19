import type { ServiceIdentifier } from "inversify";
import type { Store } from "jotai";

export const JotaiStoreToken = Symbol('jotai-store-token') as ServiceIdentifier<Store>;