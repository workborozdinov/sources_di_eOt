import { LoadServicePriority } from "../common/enums";
import { IService } from "../common/interfaces";
import { InjectableToken } from "../common/types";
import { DIContainer } from "./DIContainer";

export class DIServiceBuilder {
    constructor(
        private readonly container: DIContainer,
        private readonly service: IService,
    ) { }

    readonly to = (abstractConstructor: InjectableToken): DIServiceBuilder => {
        this.container.bindService(this.service, abstractConstructor);
        return this;
    }

    readonly toSelf = () => {
        this.container.bindService(this.service, this.service.constructor as InjectableToken);
        return this
    }

    readonly withLoad = (priority: LoadServicePriority) => {
        //TODO: check load
        this.service.load && this.container.addServiceToLoad(this.service, priority);
        return this;
    }

    readonly withInit = () => {
        //TODO: check init
        this.service.init && this.container.addServiceToInit(this.service);
        return this;
    }
}