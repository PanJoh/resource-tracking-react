import type { ServiceIdentifier } from "inversify";

export const INITIALIZE_TOKEN = Symbol('initialize-token') as ServiceIdentifier<() => void>;