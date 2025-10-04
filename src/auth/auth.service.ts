import { Injectable, UnauthorizedException, Logger } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "../users/users.service";
import { APP_CONSTANTS } from "../common/constants";
import { LoginResponseDto } from "./dto/auth.dto";
import * as bcrypt from "bcryptjs";

/**
 * Service for handling authentication operations
 * Manages login, signup, password reset, and JWT token generation
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  /**
   * Validate user credentials for login
   * @param email - User email address
   * @param password - Plain text password
   * @returns User object without password or null if invalid
   */
  async validateUser(email: string, password: string): Promise<any> {
    try {
      this.logger.log(`Validating user credentials for: ${email}`);

      const user = await this.usersService.findOne(email);
      if (!user) {
        this.logger.warn(`User not found for email: ${email}`);
        return null;
      }

      // Check if user is active
      if (!user.isActive) {
        this.logger.warn(`Inactive user attempted login: ${email}`);
        return null;
      }

      // Validate password
      const isPasswordValid = await this.usersService.validatePassword(
        password,
        user.password
      );
      if (!isPasswordValid) {
        this.logger.warn(`Invalid password for user: ${email}`);
        return null;
      }

      // Update last login timestamp
      await this.usersService.updateLastLogin(user.id);

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      this.logger.log(`User validated successfully: ${email}`);
      return userWithoutPassword;
    } catch (error: any) {
      this.logger.error(
        `Error validating user with email ${email}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Generate JWT token and login response
   * @param user - User object (without password)
   * @returns Login response with token and user data
   */
  async login(user: any): Promise<LoginResponseDto> {
    try {
      this.logger.log(`Generating login token for user: ${user.email}`);

      const payload = {
        email: user.email,
        sub: user.id,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      };

      const token = this.jwtService.sign(payload);

      const loginResponse = new LoginResponseDto(token, user);

      this.logger.log(
        `JWT token generated successfully for user: ${user.email}`
      );
      return loginResponse;
    } catch (error: any) {
      this.logger.error(
        `Error during login for user ${user.email}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Register new user account
   * @param email - User email address
   * @param password - Plain text password
   * @param firstName - Optional first name
   * @param lastName - Optional last name
   * @returns Login response with token and user data
   */
  async signup(
    email: string,
    password: string,
    firstName?: string,
    lastName?: string
  ): Promise<LoginResponseDto> {
    try {
      this.logger.log(`Processing signup for email: ${email}`);

      // Check if user already exists
      const existingUser = await this.usersService.findOne(email);
      if (existingUser) {
        this.logger.warn(`Signup attempt with existing email: ${email}`);
        throw new UnauthorizedException(APP_CONSTANTS.MESSAGES.DUPLICATE_EMAIL);
      }

      // Create new user
      const user = await this.usersService.create(
        email,
        password,
        firstName,
        lastName
      );

      // Generate login response
      const { password: _, ...userWithoutPassword } = user;
      const loginResponse = await this.login(userWithoutPassword);

      this.logger.log(`Signup completed successfully for: ${email}`);
      return loginResponse;
    } catch (error: any) {
      this.logger.error(`Error during signup for email ${email}`, error.stack);
      throw error;
    }
  }

  /**
   * Initiate forgot password process
   * @param email - User email address
   */
  async forgotPassword(email: string): Promise<void> {
    try {
      this.logger.log(`Processing forgot password request for: ${email}`);

      // Always process the request to prevent email enumeration
      // Even if user doesn't exist, we'll act like we sent an email
      const user = await this.usersService.findOne(email);

      if (user && user.isActive) {
        // Generate reset token
        const resetToken = await this.usersService.setResetPasswordToken(email);

        // Here you would typically send an email with the reset token
        // For now, we'll just log it (in production, remove this log)
        this.logger.log(`Reset token generated for ${email}: ${resetToken}`);

        // TODO: Implement email service to send reset link
        // await this.emailService.sendPasswordResetEmail(email, resetToken);
      }

      this.logger.log(`Forgot password process completed for: ${email}`);
    } catch (error: any) {
      this.logger.error(
        `Error during forgot password for email ${email}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Reset user password using token
   * @param token - Reset password token
   * @param newPassword - New plain text password
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      this.logger.log(
        `Processing password reset with token: ${token.substring(0, 8)}...`
      );

      await this.usersService.resetPassword(token, newPassword);

      this.logger.log(
        `Password reset completed successfully for token: ${token.substring(0, 8)}...`
      );
    } catch (error: any) {
      this.logger.error(
        `Error during password reset for token ${token.substring(0, 8)}...`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Update user profile information
   * @param userId - User ID
   * @param firstName - First name
   * @param lastName - Last name
   * @returns Updated user without password
   */
  async updateProfile(
    userId: string,
    firstName?: string,
    lastName?: string
  ): Promise<any> {
    try {
      this.logger.log(`Updating profile for user ID: ${userId}`);

      const updatedUser = await this.usersService.updateProfile(
        userId,
        firstName,
        lastName
      );

      // Return user without password
      const { password: _, ...userWithoutPassword } = updatedUser;

      this.logger.log(
        `Profile updated successfully for user: ${updatedUser.email}`
      );
      return userWithoutPassword;
    } catch (error: any) {
      this.logger.error(
        `Error updating profile for user ${userId}`,
        error.stack
      );
      throw error;
    }
  }
}
