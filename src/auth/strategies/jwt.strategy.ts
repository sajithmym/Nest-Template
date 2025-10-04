import { ExtractJwt, Strategy } from "passport-jwt";
import { PassportStrategy } from "@nestjs/passport";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { BackendData } from "../../settings";
import { UsersService } from "../../users/users.service";
import { JwtUserDto } from "../../common/req-jwt-user.dto";

/**
 * JWT Strategy for validating JWT tokens
 * Extracts user information from token and validates user status
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: BackendData.JWT_SECRET,
    });
  }

  /**
   * Validate JWT payload and return user data
   * @param payload - JWT payload containing user information
   * @returns JwtUserDto with user data or throws UnauthorizedException
   */
  async validate(payload: any): Promise<JwtUserDto> {
    try {
      // Validate payload structure
      if (!payload.sub || !payload.email) {
        throw new UnauthorizedException("Invalid token payload");
      }

      // Optionally verify user still exists and is active
      const user = await this.usersService.findById(payload.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException(
          "User account is inactive or not found"
        );
      }

      // Return user data for request context
      return new JwtUserDto(
        payload.sub,
        payload.email,
        payload.firstName,
        payload.lastName,
        payload.role
      );
    } catch (error) {
      throw new UnauthorizedException("Invalid token");
    }
  }
}
