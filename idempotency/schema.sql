create Table idempotency_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id varchar(100) NOT NULL,
    idempotency_key varchar(255) NOT NULL,
    request_hash varchar(64) NOT NULL,
    status varchar(20) NOT NULL DEFAULT 'PROCESSING',
    response JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(merchant_id, idempotency_key)
);