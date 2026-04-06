import { Request, Response, NextFunction } from 'express';
import { ZodTypeAny, ZodError } from 'zod';

/**
 * Middleware to validate request body, query, or params using Zod.
 * @param schema - The Zod schema to validate against.
 */
export const validate = (schema: ZodTypeAny) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                return res.status(400).json({
                    message: 'Validation failed',
                    errors: error.issues.map((err: any) => ({
                        path: err.path,
                        message: err.message
                    }))
                });
            }
            next(error);
        }
    };
};
