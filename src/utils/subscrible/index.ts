import { getUUId } from '@/utils/common';

export class PubSub {
    handlers: {
        [key: string]: {
            [id: string]: Function
        }
    } = {}

    constructor() {
        this.handlers = {};
    }
 
    subscribe(event: string, handler: Function) {
        const uuid = getUUId();
        if (this.handlers[event]) {
            /** 如果有订阅的主题 */
            this.handlers[event][uuid] = handler;
        } else {
            /** 没有订阅的主题 */
            this.handlers[event] = {
                [uuid]: handler
            };
        }

        return uuid;
    }

    unsubscribe(event: string, uuid: string) {
        delete this.handlers[event][uuid]
    }
 
    publish(event: string, {
        data, uuid
    }: { data: any; uuid?: string }) {
        if (this.handlers[event]) {
            if (uuid) {
                this.handlers[event][uuid](data);
            } else {
                Object.keys(this.handlers[event]).forEach(key => {
                    this.handlers[event][key](data);
                })
            }
        }
    }
}
