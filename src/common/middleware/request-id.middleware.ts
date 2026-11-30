
import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Reuse an existing ID or generate a new one
    const id =
      (req.headers['x-request-id'] as string) ?? randomUUID();

    // Store the ID on the request
    req.headers['x-request-id'] = id;

    // Send the ID back to the client
    res.setHeader('x-request-id', id);

    next();
  }
}
