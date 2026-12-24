import { atom, createStore } from 'jotai';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { reloadResourcesServiceFactory } from './reload-resources.service';
import { createEventBus } from 'event-bus';
import type { ReloadResourcesService } from './service-definitions';

const loadResourcesAtomSetterMock = vi.hoisted(() => vi.fn());

vi.mock('jotai-state', async (importOriginal) => {
    const mod = await importOriginal<{resourcesAtomFacade: object}>();
    
    return {
        ...mod,
        resourcesAtomFacade: {
            ...mod.resourcesAtomFacade,
            loadResourcesAtom: atom(null, loadResourcesAtomSetterMock),
        },
    };
});

const testStore = createStore();
const eventBus = createEventBus();

describe(`reload resources service unit tests`, () => {
    let service: ReloadResourcesService;

    beforeEach(() => {
        service = reloadResourcesServiceFactory(eventBus, testStore)();
    });

    afterEach(() =>{
        vi.clearAllMocks();
    });

    test('should subscribe to and unsubscribe from events', () => {
        const onSpy = vi.spyOn(eventBus, 'on');
        const offSpy = vi.spyOn(eventBus, 'off');

        service.start();

        const subEvents = [ onSpy.mock.calls[0][0], onSpy.mock.calls[1][0]];

        expect(subEvents).toStrictEqual(['resource-created', 'resource-deleted']);

        service.stop();

        const unsubEvents = [offSpy.mock.calls[0][0], offSpy.mock.calls[1][0]];

        expect(unsubEvents).toStrictEqual(['resource-created', 'resource-deleted']);
    });

    test('should not react to events', () => {
        eventBus.emit('resource-created', undefined);

        expect(loadResourcesAtomSetterMock).not.toHaveBeenCalled();

        eventBus.emit('resource-deleted', undefined);

        expect(loadResourcesAtomSetterMock).not.toHaveBeenCalled();
    });

    test('should react to events', () => {
        service.start();

        eventBus.emit('resource-created', undefined);
        expect(loadResourcesAtomSetterMock).toHaveBeenCalled();

        loadResourcesAtomSetterMock.mockClear();
        eventBus.emit('resource-deleted', undefined);
        expect(loadResourcesAtomSetterMock).toHaveBeenCalled();

        service.stop();
    });
});