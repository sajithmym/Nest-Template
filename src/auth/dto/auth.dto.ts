import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsOptional,
  IsNotEmpty,
} from "class-validator";
import { Transform } from "class-transformer";
import { APP_CONSTANTS } from "../../common/constants";

/**
 * DTO for user login request
 */
export class LoginDto {
  @IsEmail({}, { message: "Please provide a valid email address" })
  @Transform(({ value }) => value?.toLowerCase()?.trim())
  email!: string;

  @IsString({ message: "Password must be a string" })
  @IsNotEmpty({ message: "Password is required" })
  @MinLength(APP_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH, {
    message: `Password must be at least ${APP_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH} characters long`,
  })
  password!: string;
}

/**
 * DTO for user signup request
 */
export class SignupDto {
  @IsEmail({}, { message: "Please provide a valid email address" })
  @Transform(({ value }) => value?.toLowerCase()?.trim())
  email!: string;

  @IsString({ message: "Password must be a string" })
  @MinLength(APP_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH, {
    message: `Password must be at least ${APP_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH} characters long`,
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
  })
  password!: string;

  @IsOptional()
  @IsString({ message: "First name must be a string" })
  @MinLength(APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH, {
    message: `First name must be at least ${APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH} characters long`,
  })
  @MaxLength(APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH, {
    message: `First name must not exceed ${APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH} characters`,
  })
  @Transform(({ value }) => value?.trim())
  firstName?: string;

  @IsOptional()
  @IsString({ message: "Last name must be a string" })
  @MinLength(APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH, {
    message: `Last name must be at least ${APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH} characters long`,
  })
  @MaxLength(APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH, {
    message: `Last name must not exceed ${APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH} characters`,
  })
  @Transform(({ value }) => value?.trim())
  lastName?: string;
}

/**
 * DTO for forgot password request
 */
export class ForgotPasswordDto {
  @IsEmail({}, { message: "Please provide a valid email address" })
  @Transform(({ value }) => value?.toLowerCase()?.trim())
  email!: string;
}

/**
 * DTO for reset password request
 */
export class ResetPasswordDto {
  @IsString({ message: "Reset token is required" })
  @IsNotEmpty({ message: "Reset token cannot be empty" })
  token!: string;

  @IsString({ message: "New password must be a string" })
  @MinLength(APP_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH, {
    message: `Password must be at least ${APP_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH} characters long`,
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
  })
  newPassword!: string;
}

/**
 * DTO for update profile request
 */
export class UpdateProfileDto {
  @IsOptional()
  @IsString({ message: "First name must be a string" })
  @MinLength(APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH, {
    message: `First name must be at least ${APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH} characters long`,
  })
  @MaxLength(APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH, {
    message: `First name must not exceed ${APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH} characters`,
  })
  @Transform(({ value }) => value?.trim())
  firstName?: string;

  @IsOptional()
  @IsString({ message: "Last name must be a string" })
  @MinLength(APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH, {
    message: `Last name must be at least ${APP_CONSTANTS.VALIDATION.NAME_MIN_LENGTH} characters long`,
  })
  @MaxLength(APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH, {
    message: `Last name must not exceed ${APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH} characters`,
  })
  @Transform(({ value }) => value?.trim())
  lastName?: string;
}

/**
 * DTO for login response
 */
export class LoginResponseDto {
  access_token: string;
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role?: string;
  };

  constructor(token: string, user: any) {
    this.access_token = token;
    this.user = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };
  }
}
