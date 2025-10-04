import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Logger,
  Put,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  UsePipes,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LocalAuthGuard } from "./guards/local-auth.guard";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import {
  LoginDto,
  SignupDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  UpdateProfileDto,
  LoginResponseDto,
} from "./dto/auth.dto";
import { ResponseHelper, ApiResponseDto } from "../common/api-respose.dto";
import { APP_CONSTANTS } from "../common/constants";
import { AuthenticatedRequest } from "../common/req-jwt-user.dto";

/**
 * Controller for handling authentication endpoints
 * Provides login, signup, password reset, and profile management
 */
@Controller("auth")
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  })
)
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private authService: AuthService) {}

  /**
   * User login endpoint
   * @param req - Request with validated user from LocalAuthGuard
   * @returns API response with JWT token and user data
   */
  @UseGuards(LocalAuthGuard)
  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(
    @Request() req: AuthenticatedRequest
  ): Promise<ApiResponseDto<LoginResponseDto>> {
    try {
      this.logger.log(`Login requested for: ${req.user?.email}`);

      const result = await this.authService.login(req.user);

      this.logger.log(`Login successful for: ${req.user?.email}`);
      return ResponseHelper.success(APP_CONSTANTS.MESSAGES.SUCCESS, result);
    } catch (error: any) {
      this.logger.error(`Login failed for: ${req.user?.email}`, error.stack);
      throw error;
    }
  }

  /**
   * User signup endpoint
   * @param signupDto - Signup data with validation
   * @returns API response with JWT token and user data
   */
  @Post("signup")
  @HttpCode(HttpStatus.CREATED)
  async signup(
    @Body() signupDto: SignupDto
  ): Promise<ApiResponseDto<LoginResponseDto>> {
    try {
      this.logger.log(`Signup requested for: ${signupDto.email}`);

      const result = await this.authService.signup(
        signupDto.email,
        signupDto.password,
        signupDto.firstName,
        signupDto.lastName
      );

      this.logger.log(`Signup successful for: ${signupDto.email}`);
      return ResponseHelper.success(APP_CONSTANTS.MESSAGES.CREATED, result);
    } catch (error: any) {
      this.logger.error(`Signup failed for: ${signupDto.email}`, error.stack);
      throw error;
    }
  }

  /**
   * Forgot password endpoint
   * @param forgotPasswordDto - Email for password reset
   * @returns API response confirming reset email sent
   */
  @Post("forgot-password")
  @HttpCode(HttpStatus.OK)
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto
  ): Promise<ApiResponseDto<null>> {
    try {
      this.logger.log(
        `Forgot password requested for: ${forgotPasswordDto.email}`
      );

      await this.authService.forgotPassword(forgotPasswordDto.email);

      this.logger.log(
        `Reset token process initiated for: ${forgotPasswordDto.email}`
      );
      return ResponseHelper.success(APP_CONSTANTS.MESSAGES.PASSWORD_RESET_SENT);
    } catch (error: any) {
      this.logger.error(
        `Forgot password process failed for: ${forgotPasswordDto.email}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Reset password endpoint
   * @param resetPasswordDto - Reset token and new password
   * @returns API response confirming password reset
   */
  @Post("reset-password")
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto
  ): Promise<ApiResponseDto<null>> {
    try {
      this.logger.log(
        `Reset password attempt using token: ${resetPasswordDto.token.substring(0, 8)}...`
      );

      await this.authService.resetPassword(
        resetPasswordDto.token,
        resetPasswordDto.newPassword
      );

      this.logger.log(
        `Password reset successful for token: ${resetPasswordDto.token.substring(0, 8)}...`
      );
      return ResponseHelper.success(
        APP_CONSTANTS.MESSAGES.PASSWORD_RESET_SUCCESS
      );
    } catch (error: any) {
      this.logger.error(
        `Reset password failed for token: ${resetPasswordDto.token.substring(0, 8)}...`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Get user profile endpoint
   * @param req - Authenticated request with user data
   * @returns API response with user profile data
   */
  @UseGuards(JwtAuthGuard)
  @Get("profile")
  @HttpCode(HttpStatus.OK)
  async getProfile(
    @Request() req: AuthenticatedRequest
  ): Promise<ApiResponseDto<any>> {
    try {
      this.logger.log(`Profile requested for user: ${req.user?.email}`);

      // Return user data from JWT token
      const userData = {
        id: req.user.id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        role: req.user.role,
      };

      return ResponseHelper.success(APP_CONSTANTS.MESSAGES.SUCCESS, userData);
    } catch (error: any) {
      this.logger.error(
        `Fetching profile failed for user: ${req.user?.email}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Update user profile endpoint
   * @param req - Authenticated request with user data
   * @param updateProfileDto - Profile update data
   * @returns API response with updated user data
   */
  @UseGuards(JwtAuthGuard)
  @Put("profile")
  @HttpCode(HttpStatus.OK)
  async updateProfile(
    @Request() req: AuthenticatedRequest,
    @Body() updateProfileDto: UpdateProfileDto
  ): Promise<ApiResponseDto<any>> {
    try {
      this.logger.log(`Profile update requested for user: ${req.user?.email}`);

      const updatedUser = await this.authService.updateProfile(
        req.user.id,
        updateProfileDto.firstName,
        updateProfileDto.lastName
      );

      this.logger.log(`Profile updated successfully for: ${req.user?.email}`);
      return ResponseHelper.success(
        APP_CONSTANTS.MESSAGES.UPDATED,
        updatedUser
      );
    } catch (error: any) {
      this.logger.error(
        `Profile update failed for user: ${req.user?.email}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Verify JWT token endpoint
   * @param req - Authenticated request with user data
   * @returns API response confirming token validity
   */
  @UseGuards(JwtAuthGuard)
  @Post("verify-token")
  @HttpCode(HttpStatus.OK)
  async verifyToken(
    @Request() req: AuthenticatedRequest
  ): Promise<ApiResponseDto<any>> {
    try {
      this.logger.log(
        `Token verification requested for user: ${req.user?.email}`
      );

      const userData = {
        id: req.user.id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        role: req.user.role,
        isValid: true,
      };

      return ResponseHelper.success("Token is valid", userData);
    } catch (error: any) {
      this.logger.error(
        `Token verification failed for user: ${req.user?.email}`,
        error.stack
      );
      throw error;
    }
  }
}
