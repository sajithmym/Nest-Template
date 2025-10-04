import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsUUID,
  IsInt,
  Min,
  Max,
} from "class-validator";
import { Type, Transform } from "class-transformer";
import { APP_CONSTANTS } from "../../common/constants";

/**
 * DTO for querying users with pagination and filters
 */
export class GetUsersQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Page must be an integer" })
  @Min(1, { message: "Page must be at least 1" })
  page?: number = APP_CONSTANTS.PAGINATION.DEFAULT_PAGE;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Limit must be an integer" })
  @Min(1, { message: "Limit must be at least 1" })
  @Max(APP_CONSTANTS.PAGINATION.MAX_LIMIT, {
    message: `Limit must not exceed ${APP_CONSTANTS.PAGINATION.MAX_LIMIT}`,
  })
  limit?: number = APP_CONSTANTS.PAGINATION.DEFAULT_LIMIT;

  @IsOptional()
  @IsEnum(Object.values(APP_CONSTANTS.USER_ROLES), {
    message: `Role must be one of: ${Object.values(APP_CONSTANTS.USER_ROLES).join(", ")}`,
  })
  role?: string;

  @IsOptional()
  @Transform(({ value }: { value: any }) => {
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
  })
  @IsBoolean({ message: "isActive must be a boolean" })
  isActive?: boolean;

  @IsOptional()
  @IsString({ message: "Search must be a string" })
  @Transform(({ value }: { value: any }) => value?.trim())
  search?: string;
}

/**
 * DTO for creating a new user (admin endpoint)
 */
export class CreateUserDto {
  @IsEmail({}, { message: "Please provide a valid email address" })
  @Transform(({ value }: { value: any }) => value?.toLowerCase()?.trim())
  email!: string;

  @IsString({ message: "Password must be a string" })
  password!: string;

  @IsOptional()
  @IsString({ message: "First name must be a string" })
  @Transform(({ value }: { value: any }) => value?.trim())
  firstName?: string;

  @IsOptional()
  @IsString({ message: "Last name must be a string" })
  @Transform(({ value }: { value: any }) => value?.trim())
  lastName?: string;

  @IsOptional()
  @IsEnum(Object.values(APP_CONSTANTS.USER_ROLES), {
    message: `Role must be one of: ${Object.values(APP_CONSTANTS.USER_ROLES).join(", ")}`,
  })
  role?: string = APP_CONSTANTS.USER_ROLES.CUSTOMER;

  @IsOptional()
  @IsBoolean({ message: "isActive must be a boolean" })
  isActive?: boolean = true;
}

/**
 * DTO for updating user information (admin endpoint)
 */
export class UpdateUserDto {
  @IsOptional()
  @IsString({ message: "First name must be a string" })
  @Transform(({ value }: { value: any }) => value?.trim())
  firstName?: string;

  @IsOptional()
  @IsString({ message: "Last name must be a string" })
  @Transform(({ value }: { value: any }) => value?.trim())
  lastName?: string;

  @IsOptional()
  @IsEnum(Object.values(APP_CONSTANTS.USER_ROLES), {
    message: `Role must be one of: ${Object.values(APP_CONSTANTS.USER_ROLES).join(", ")}`,
  })
  role?: string;

  @IsOptional()
  @IsBoolean({ message: "isActive must be a boolean" })
  isActive?: boolean;
}

/**
 * DTO for user response (without sensitive data)
 */
export class UserResponseDto {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  fullName: string;

  constructor(user: any) {
    this.id = user.id;
    this.email = user.email;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.role = user.role;
    this.isActive = user.isActive;
    this.lastLoginAt = user.lastLoginAt;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
    this.fullName = user.fullName;
  }
}

/**
 * DTO for user ID parameter validation
 */
export class UserParamsDto {
  @IsUUID(4, { message: "User ID must be a valid UUID" })
  id!: string;
}
