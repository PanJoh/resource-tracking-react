import { createEventBus, type EventBusInterface } from 'event-bus';
import { atom, createStore } from 'jotai';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';
import { unauthHandlerInitialization } from './unauth-handler';
import { userAtomFacade, type UserAtoms } from 'jotai-state';

const logoutAtomSetterMock = vi.fn();

const userAtomsMock = {
    ...userAtomFacade,
    logoutAtom: atom(null, logoutAtomSetterMock),
} as UserAtoms;

const store = createStore();

describe('unauth handler unit tests', () => {
    let eventBus: EventBusInterface;
    let handler: () => void;

    beforeEach(() => {
        eventBus = createEventBus();
        handler = unauthHandlerInitialization(eventBus, store, userAtomsMock);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    test('should subscrbe to unauth event', () => {
        const onSpy = vi.spyOn(eventBus, 'on');

        handler();

        expect(onSpy.mock.calls[0][0]).toBe('unauth');
    });

    test('should react to unauth event correctly', () => {
        handler();
        eventBus.emit('unauth', undefined);

        expect(logoutAtomSetterMock).toHaveBeenCalled();
    });
})