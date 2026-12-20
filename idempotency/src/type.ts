export type IdempotencyStatus  = 'PROCESSING' | 'COMPLETED'

export interface IdempotencyRecord {
    merchantId: string;
    key: string;
    requestHash: string;
    status: IdempotencyStatus;
    responseStatus?: number;
    responseBody?: unknown;
}

export interface StoredResponse {
    status: number;
    body: unknown;
}