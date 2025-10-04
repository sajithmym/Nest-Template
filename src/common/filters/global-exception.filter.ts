import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Request, Response } from "express";
import { QueryFailedError } from "typeorm";
import { ResponseHelper } from "../api-respose.dto";
import { APP_CONSTANTS } from "../constants";

/**
 * Global exception filter to handle all types of exceptions
 * and return consistent error responses
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string = APP_CONSTANTS.MESSAGES.INTERNAL_ERROR;
    let errors: string[] = [];

    // Handle different types of exceptions
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === "string") {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === "object" &&
        exceptionResponse !== null
      ) {
        const responseObj = exceptionResponse as any;
        message = responseObj.message || responseObj.error || message;

        // Handle validation errors
        if (Array.isArray(responseObj.message)) {
          errors = responseObj.message;
          message = APP_CONSTANTS.MESSAGES.VALIDATION_ERROR;
        }
      }
    } else if (exception instanceof QueryFailedError) {
      // Handle database errors
      status = HttpStatus.BAD_REQUEST;
      message = "Database operation failed";

      // Handle specific database errors
      const error = exception as any;
      if (error.code === "ER_DUP_ENTRY" || error.code === "23505") {
        message = APP_CONSTANTS.MESSAGES.DUPLICATE_EMAIL;
        status = HttpStatus.CONFLICT;
      }

      errors = [error.message];
    } else if (exception instanceof Error) {
      // Handle generic errors
      message = exception.message || APP_CONSTANTS.MESSAGES.INTERNAL_ERROR;
      errors = [exception.message];
    }

    // Log the error
    this.logger.error(
      `HTTP ${status} Error: ${message}`,
      exception instanceof Error ? exception.stack : exception
    );

    // Log request details for debugging
    this.logger.error(
      `Request details: ${request.method} ${request.url}`,
      JSON.stringify({
        body: request.body,
        params: request.params,
        query: request.query,
        headers: request.headers,
      })
    );

    // Send consistent error response
    const errorResponse = ResponseHelper.error(message, errors);

    response.status(status).json(errorResponse);
  }
}
