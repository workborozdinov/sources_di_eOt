import { SortedMap } from "../collections/SortedMap";
import { LoadServicePriority } from "../common/enums";
import { IDIBinder, IDIInitializer, IService } from "../common/interfaces";
import { InjectableToken } from "../common/types";
import { DIServiceBuilder } from "./DIServiceBuilder";

export class DIContainer implements IDIBinder, IDIInitializer {
    private readonly _services: Map<InjectableToken, IService> = new Map();
    
    private readonly _loadableServices: SortedMap<LoadServicePriority, Set<IService>> = new SortedMap();
    private readonly _serviceToInit: Set<IService> = new Set();

    //TODO: Check all services for usage InjectableToken???
    readonly initialize = async (): Promise<void> => {
        await this._loadServices();
        await this._initServices();
    }

    public resolveService = (token: InjectableToken) => {
        if (!this._services.has(token)) throw new Error(`[DI] ${token.name} -> but null!`);
        return this._services.get(token);
    }

    readonly bindInstance = (service: IService) => new DIServiceBuilder(this, service);
    readonly bindService = (service: IService, token: InjectableToken) => {
        if (this._services.has(token)) throw new Error(`[DI] Token ${token.name} is already in use!`);
        this._services.set(token, service);
    }

    readonly addServiceToInit = (service: IService) => this._serviceToInit.add(service);
    readonly addServiceToLoad = (service: IService, priority: LoadServicePriority) => {        
        if (!this._loadableServices.has(priority)) this._loadableServices.set(priority, new Set());
        this._loadableServices.get(priority)?.add(service);
    }

    private async _loadServices(): Promise<void> {
        const loadProcess = this._loadableServices.map((services, priority) => { return { services: Array.from(services), priority } });

        const doLoad = async (service: IService, priority: LoadServicePriority): Promise<void> => {
            await service.load?.();
            this._loadableServices.get(priority)?.delete(service);
        }

        for (const loads of loadProcess) { await Promise.all(loads.services.map(service => doLoad(service, loads.priority))); }
    }

    private async _initServices(): Promise<void> {
        const servicesToInit = Array.from(this._serviceToInit.values());
        
        const doInit = async (service: IService): Promise<void> => {
            await service.init?.();
            this._serviceToInit.delete(service);
        }
        
        await Promise.all(servicesToInit.map(service => doInit(service)));
    }
}

export const DIInstance = new DIContainer();

export const DIBinder: IDIBinder = DIInstance;
export const DIInitializer: IDIInitializer = DIInstance;