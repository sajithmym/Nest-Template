import {
  IsBoolean,
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
} from "class-validator";
import { Type } from "class-transformer";

/**
 * Standard API Response structure for all endpoints
 * Ensures consistent response format across the application
 */
export class ApiResponseDto<T = any> {
  @IsBoolean()
  success: boolean;

  @IsString()
  message: string;

  @IsOptional()
  data?: T;

  @IsNumber()
  errorCount: number;

  @IsOptional()
  @IsArray()
  errors?: string[];

  constructor(success: boolean, message: string, data?: T, errors?: string[]) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.errorCount = errors ? errors.length : 0;
    this.errors = errors;
  }
}

/**
 * Paginated response structure for list endpoints
 */
export class PaginatedResponseDto<T = any> {
  @IsBoolean()
  success: boolean = true;

  @IsString()
  message: string = "";

  @IsOptional()
  data?: {
    items: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };

  @IsNumber()
  errorCount: number = 0;

  @IsOptional()
  @IsArray()
  errors?: string[];
}

/**
 * Helper functions to create standardized responses
 */
export class ResponseHelper {
  /**
   * Creates a successful response
   */
  static success<T>(message: string, data?: T): ApiResponseDto<T> {
    return new ApiResponseDto<T>(true, message, data);
  }

  /**
   * Creates an error response
   */
  static error(message: string, errors?: string[]): ApiResponseDto<null> {
    return new ApiResponseDto<null>(false, message, null, errors);
  }

  /**
   * Creates a paginated response
   */
  static paginated<T>(
    message: string,
    items: T[],
    page: number,
    limit: number,
    total: number
  ): PaginatedResponseDto<T> {
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
      success: true,
      message,
      data: {
        items,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext,
          hasPrev,
        },
      },
      errorCount: 0,
    };
  }
}
