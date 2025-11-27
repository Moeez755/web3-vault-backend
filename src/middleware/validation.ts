import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../utils/errors';

export const validateBody = (requiredFields: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const missingFields: string[] = [];

    for (const field of requiredFields) {
      if (!req.body[field]) {
        missingFields.push(field);
      }
    }

    if (missingFields.length > 0) {
      throw new ValidationError(`Missing required fields: ${missingFields.join(', ')}`);
    }

    next();
  };
};
