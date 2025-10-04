import { IsUUID, IsEmail, IsString, IsOptional } from "class-validator";

/**
 * JWT User data structure extracted from the token
 * Used in request objects after JWT authentication
 */
export class JwtUserDto {
  @IsUUID()
  id: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  role?: string;

  constructor(
    id: string,
    email: string,
    firstName?: string,
    lastName?: string,
    role?: string
  ) {
    this.id = id;
    this.email = email;
    this.firstName = firstName;
    this.lastName = lastName;
    this.role = role;
  }
}

/**
 * Interface for Express Request with authenticated user
 */
export interface AuthenticatedRequest extends Request {
  user: JwtUserDto;
}
