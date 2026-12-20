import { IdempotencyRepository } from "./idempotencyRepo";
import { StoredResponse } from "./type";

export class IdempotencyService {
    constructor(private repository: IdempotencyRepository){};

    private hashRequest(body: unknown): string {
        return createHash("sha256").update(JSON.stringify(body)).digest("hex");
    }

    async execute(
        merchantId: string, 
        key: string, 
        body: unknown, 
        handler: ()=>Promise<StoredResponse>
    ) {
        const hash = this.hashRequest(body);

        // 1. Atomically claim key
        const claimed = await this.repository.claim(merchantId,key,hash);

        // 2. Existing key
        if(!claimed) {
            const existing = await this.repository.find(merchantId,key);
            if(!existing) {
                throw new Error("Idempotency record unavaialable; retry");
            }

            if(existing.request_hash != hash) {
                throw new Error("422: Idempotency key reused with different payload");
            }

            if(existing.status === "PROCESSING") {
                throw new Error("409: Request already processing");
            }

            return {
                status: existing.response_status,
                body: existing.response_body
            };
        }
        //3. Execute business logic
        const response = await handler();

        await this.repository.complete(merchantId,key,response);
        return response;
    }
}