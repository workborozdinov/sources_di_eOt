import { DIInstance } from "../core/DIContainer";
import { InjectableToken } from "./types";

export function inject(extractToken: () => InjectableToken) {
    return function(target: any, key: string) {
        Object.defineProperty(target, key, {
            get(this: any){
                Object.defineProperty(this, key, {
                    get: () => DIInstance.resolveService(extractToken()),
                    set: () => { },
                    enumerable: true,
                    configurable: true,
                });
                return this[key];
            },
            set() { },
            enumerable: true,
            configurable: true,
        });
    } 
}