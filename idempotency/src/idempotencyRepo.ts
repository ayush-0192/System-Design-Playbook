import { StoredResponse } from "./type";

export class IdempotencyRepository {
    constructor(private db: Pool) {};

    async claim(merchantId: string, key: string, hash: string) {
        const result = await this.db.query(
            `INSERT INTO idempotency_keys
            (merchant_id, idempotency_key,request_hash,status,expires_at)
            VALUES ($1,$2,$3,'PROCESSING',NOW() + INTERVAL '24 hours')
            ON CONFLICT (merchant_id, idempotency_key)
            DO NOTHING
            RETURNING id
            `,
            [merchantId,key,hash]
        );

        return result.rowcCount === 1;
    }

    async find(merchantId: string, key: string) {
        const result = await this.db.query(
            `SELECT * FROM idempotency_keys
            WHERE merchant_id = $1
            AND idempotency_key = $2
            `,
            [merchantId,key]
        );
        return result.rows[0] ?? null;
    }

    async complete(merchantId: string, key: string, response: StoredResponse) {
        await this.db.query(
            `UPDATED idempotency_keys
            SET status = 'COMPLETED'
            response_status = $3,
            response_body = $4
            WHERE merchant_id = $1
            AND idempotency_key = $2
            `,
            [
                merchantId,
                key,
                response.status,
                JSON.stringify(response.body)
            ]
        );
    }
}