import { createEventBus, type EventBusInterface } from 'event-bus';
import { atom, createStore } from 'jotai';
import { vi, describe, test, expect, beforeEach, afterAll, afterEach } from 'vitest';
import { unauthHandlerInitialization } from './unauth-handler';

const logoutAtomSetterMock = vi.hoisted(() => vi.fn());

vi.mock('jotai-state', async (importOriginal) => {
    const mod = await importOriginal<{userAtomFacade: object}>();

    return {
        ...mod,
        userAtomFacade: {
            ...mod.userAtomFacade,
            logoutAtom: atom(null, logoutAtomSetterMock),
        },
    };
});

const store = createStore();

describe('unauth handler unit tests', () => {
    let eventBus: EventBusInterface;
    let handler: () => void;

    beforeEach(() => {
        eventBus = createEventBus();
        handler = unauthHandlerInitialization(eventBus, store);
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