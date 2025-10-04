import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, MoreThan, FindManyOptions } from "typeorm";
import { User } from "../entities/user.entity";
import { APP_CONSTANTS } from "../common/constants";
import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";

/**
 * Service for managing user operations
 * Handles CRUD operations, authentication, and user management
 */
@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>
  ) {}

  /**
   * Find user by email address
   * @param email - User email address
   * @returns User entity or null if not found
   */
  async findOne(email: string): Promise<User | null> {
    try {
      this.logger.log(`Finding user by email: ${email}`);
      const user = await this.usersRepository.findOne({
        where: { email: email.toLowerCase() },
      });

      if (!user) {
        this.logger.warn(`User not found for email: ${email}`);
      }

      return user;
    } catch (error: any) {
      this.logger.error(`Error finding user by email ${email}`, error.stack);
      throw error;
    }
  }

  /**
   * Find user by ID
   * @param id - User ID
   * @returns User entity or null if not found
   */
  async findById(id: string): Promise<User | null> {
    try {
      this.logger.log(`Finding user by ID: ${id}`);
      const user = await this.usersRepository.findOne({ where: { id } });

      if (!user) {
        this.logger.warn(`User not found for ID: ${id}`);
      }

      return user;
    } catch (error: any) {
      this.logger.error(`Error finding user by ID ${id}`, error.stack);
      throw error;
    }
  }

  /**
   * Create a new user
   * @param email - User email address
   * @param password - Plain text password
   * @param firstName - Optional first name
   * @param lastName - Optional last name
   * @param role - User role (defaults to customer)
   * @returns Created user entity
   */
  async create(
    email: string,
    password: string,
    firstName?: string,
    lastName?: string,
    role?: string
  ): Promise<User> {
    try {
      this.logger.log(`Creating user with email: ${email}`);

      // Check if user already exists
      const existingUser = await this.findOne(email);
      if (existingUser) {
        this.logger.error(`User already exists with email: ${email}`);
        throw new ConflictException(APP_CONSTANTS.MESSAGES.DUPLICATE_EMAIL);
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user entity
      const user = this.usersRepository.create({
        email: email.toLowerCase(),
        password: hashedPassword,
        firstName: firstName?.trim(),
        lastName: lastName?.trim(),
        role: role || APP_CONSTANTS.USER_ROLES.CUSTOMER,
        isActive: true,
      });

      const savedUser = await this.usersRepository.save(user);
      this.logger.log(`User created successfully: ${savedUser.email}`);

      return savedUser;
    } catch (error: any) {
      this.logger.error(`Error creating user with email ${email}`, error.stack);
      throw error;
    }
  }

  /**
   * Get all users with pagination and filtering
   * @param page - Page number
   * @param limit - Items per page
   * @param role - Filter by role
   * @param isActive - Filter by active status
   * @returns Paginated users list
   */
  async findAll(
    page: number = APP_CONSTANTS.PAGINATION.DEFAULT_PAGE,
    limit: number = APP_CONSTANTS.PAGINATION.DEFAULT_LIMIT,
    role?: string,
    isActive?: boolean
  ): Promise<{ users: User[]; total: number }> {
    try {
      this.logger.log(`Finding all users - Page: ${page}, Limit: ${limit}`);

      // Validate pagination parameters
      const validatedPage = Math.max(1, page);
      const validatedLimit = Math.min(
        Math.max(1, limit),
        APP_CONSTANTS.PAGINATION.MAX_LIMIT
      );
      const skip = (validatedPage - 1) * validatedLimit;

      // Build query options
      const queryOptions: FindManyOptions<User> = {
        skip,
        take: validatedLimit,
        order: { createdAt: "DESC" },
        where: {},
      };

      // Add filters
      if (role) {
        (queryOptions.where as any).role = role;
      }

      if (isActive !== undefined) {
        (queryOptions.where as any).isActive = isActive;
      }

      // Execute query
      const [users, total] =
        await this.usersRepository.findAndCount(queryOptions);

      this.logger.log(`Found ${users.length} users out of ${total} total`);

      return { users, total };
    } catch (error: any) {
      this.logger.error("Error finding all users", error.stack);
      throw error;
    }
  }

  /**
   * Set reset password token for user
   * @param email - User email address
   * @returns Generated reset token
   */
  async setResetPasswordToken(email: string): Promise<string> {
    try {
      this.logger.log(`Setting reset password token for email: ${email}`);

      const user = await this.findOne(email);
      if (!user) {
        this.logger.error(
          `Cannot set reset token, user not found for email: ${email}`
        );
        throw new NotFoundException(APP_CONSTANTS.MESSAGES.NOT_FOUND);
      }

      // Generate secure random token
      const token = crypto.randomBytes(32).toString("hex");
      const expires = new Date();
      expires.setHours(expires.getHours() + 1); // Token expires in 1 hour

      // Update user with reset token
      user.resetPasswordToken = token;
      user.resetPasswordExpires = expires;

      await this.usersRepository.save(user);

      this.logger.log(`Reset token set for ${email}`);
      return token;
    } catch (error: any) {
      this.logger.error(
        `Error setting reset password token for email ${email}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Reset user password using token
   * @param token - Reset password token
   * @param newPassword - New password
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      this.logger.log(
        `Resetting password with token: ${token.substring(0, 8)}...`
      );

      const user = await this.usersRepository.findOne({
        where: {
          resetPasswordToken: token,
          resetPasswordExpires: MoreThan(new Date()),
        },
      });

      if (!user) {
        this.logger.error(
          `Invalid or expired reset token: ${token.substring(0, 8)}...`
        );
        throw new NotFoundException(APP_CONSTANTS.MESSAGES.INVALID_RESET_TOKEN);
      }

      // Hash new password and clear reset token
      user.password = await bcrypt.hash(newPassword, 12);
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;

      await this.usersRepository.save(user);

      this.logger.log(`Password reset successfully for user: ${user.email}`);
    } catch (error: any) {
      this.logger.error(
        `Error resetting password with token ${token.substring(0, 8)}...`,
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
   * @returns Updated user entity
   */
  async updateProfile(
    userId: string,
    firstName?: string,
    lastName?: string
  ): Promise<User> {
    try {
      this.logger.log(`Updating profile for user ID: ${userId}`);

      const user = await this.findById(userId);
      if (!user) {
        this.logger.error(`User not found for update: ${userId}`);
        throw new NotFoundException(APP_CONSTANTS.MESSAGES.NOT_FOUND);
      }

      // Update profile fields
      if (firstName !== undefined) {
        user.firstName = firstName.trim() || undefined;
      }

      if (lastName !== undefined) {
        user.lastName = lastName.trim() || undefined;
      }

      const updatedUser = await this.usersRepository.save(user);

      this.logger.log(`Profile updated for user: ${updatedUser.email}`);
      return updatedUser;
    } catch (error: any) {
      this.logger.error(
        `Error updating profile for user ${userId}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Update user's last login timestamp
   * @param userId - User ID
   */
  async updateLastLogin(userId: string): Promise<void> {
    try {
      this.logger.log(`Updating last login for user ID: ${userId}`);

      await this.usersRepository.update(userId, {
        lastLoginAt: new Date(),
      });

      this.logger.log(`Last login updated for user ID: ${userId}`);
    } catch (error: any) {
      this.logger.error(
        `Error updating last login for user ${userId}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Deactivate user account
   * @param userId - User ID
   * @returns Updated user entity
   */
  async deactivateUser(userId: string): Promise<User> {
    try {
      this.logger.log(`Deactivating user ID: ${userId}`);

      const user = await this.findById(userId);
      if (!user) {
        this.logger.error(`User not found for deactivation: ${userId}`);
        throw new NotFoundException(APP_CONSTANTS.MESSAGES.NOT_FOUND);
      }

      user.isActive = false;
      const updatedUser = await this.usersRepository.save(user);

      this.logger.log(`User deactivated: ${updatedUser.email}`);
      return updatedUser;
    } catch (error: any) {
      this.logger.error(`Error deactivating user ${userId}`, error.stack);
      throw error;
    }
  }

  /**
   * Activate user account
   * @param userId - User ID
   * @returns Updated user entity
   */
  async activateUser(userId: string): Promise<User> {
    try {
      this.logger.log(`Activating user ID: ${userId}`);

      const user = await this.findById(userId);
      if (!user) {
        this.logger.error(`User not found for activation: ${userId}`);
        throw new NotFoundException(APP_CONSTANTS.MESSAGES.NOT_FOUND);
      }

      user.isActive = true;
      const updatedUser = await this.usersRepository.save(user);

      this.logger.log(`User activated: ${updatedUser.email}`);
      return updatedUser;
    } catch (error: any) {
      this.logger.error(`Error activating user ${userId}`, error.stack);
      throw error;
    }
  }

  /**
   * Validate password against hash
   * @param plainPassword - Plain text password
   * @param hashedPassword - Hashed password
   * @returns Boolean indicating if password is valid
   */
  async validatePassword(
    plainPassword: string,
    hashedPassword: string
  ): Promise<boolean> {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error: any) {
      this.logger.error("Error validating password", error.stack);
      return false;
    }
  }
}
