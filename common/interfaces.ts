import { DIServiceBuilder } from "../core/DIServiceBuilder";

export interface ILoadable { load(): Promise<void> | void; }
export interface IInitable { init(): Promise<void> | void; }

//WARN: Weak Type
export interface IService extends Partial<IInitable & ILoadable> { }

export interface IDIBinder { bindInstance(service: IService): DIServiceBuilder }
export interface IDIInitializer { initialize(): Promise<void> }