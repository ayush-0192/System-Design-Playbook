import { IdempotencyService } from "./idempotencyService";

export function idempotencyMiddleWare(service: IdempotencyService) {
    return async (req, res, next ) =>  {
        const key = req.headers["idempotency-key"];

        if (!key || Array.isArray(key)) {
            return res.status(400).json({
                message: "Idempotency-Key required"
            });
        }

        const merchantId = req.user.merchantId;

        try {
            const result = await service.execute(
                merchantId,
                key,
                req.body,
                async () => {
                    return {
                        status: 201,
                        body: await createPayment(req.body)
                    };
                }
            );

            return res.status(result.status).json(result.body);

        } catch (error) {
            next(error);
        }
    };
}