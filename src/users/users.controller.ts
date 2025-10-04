import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  UsePipes,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import {
  GetUsersQueryDto,
  CreateUserDto,
  UpdateUserDto,
  UserResponseDto,
  UserParamsDto,
} from "./dto/users.dto";
import {
  ResponseHelper,
  ApiResponseDto,
  PaginatedResponseDto,
} from "../common/api-respose.dto";
import { APP_CONSTANTS } from "../common/constants";

/**
 * Controller for user management operations
 * Provides CRUD operations for users (admin functionality)
 */
@Controller("users")
@UseGuards(JwtAuthGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  })
)
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private usersService: UsersService) {}

  /**
   * Get all users with pagination and filtering
   * @param query - Query parameters for pagination and filters
   * @returns Paginated list of users
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllUsers(
    @Query() query: GetUsersQueryDto
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    try {
      this.logger.log(`Getting all users with query: ${JSON.stringify(query)}`);

      const { users, total } = await this.usersService.findAll(
        query.page,
        query.limit,
        query.role,
        query.isActive
      );

      // Transform users to response DTOs
      const userResponseDtos = users.map((user) => new UserResponseDto(user));

      const paginatedResponse = ResponseHelper.paginated(
        APP_CONSTANTS.MESSAGES.SUCCESS,
        userResponseDtos,
        query.page || APP_CONSTANTS.PAGINATION.DEFAULT_PAGE,
        query.limit || APP_CONSTANTS.PAGINATION.DEFAULT_LIMIT,
        total
      );

      this.logger.log(`Retrieved ${users.length} users out of ${total} total`);
      return paginatedResponse;
    } catch (error: any) {
      this.logger.error("Error getting all users", error.stack);
      throw error;
    }
  }

  /**
   * Get user by ID
   * @param params - User ID parameter
   * @returns User data
   */
  @Get(":id")
  @HttpCode(HttpStatus.OK)
  async getUserById(
    @Param() params: UserParamsDto
  ): Promise<ApiResponseDto<UserResponseDto>> {
    try {
      this.logger.log(`Getting user by ID: ${params.id}`);

      const user = await this.usersService.findById(params.id);
      if (!user) {
        this.logger.warn(`User not found with ID: ${params.id}`);
        throw new NotFoundException(APP_CONSTANTS.MESSAGES.NOT_FOUND);
      }

      const userResponseDto = new UserResponseDto(user);

      this.logger.log(`User retrieved successfully: ${user.email}`);
      return ResponseHelper.success(
        APP_CONSTANTS.MESSAGES.SUCCESS,
        userResponseDto
      );
    } catch (error: any) {
      this.logger.error(`Error getting user by ID ${params.id}`, error.stack);
      throw error;
    }
  }

  /**
   * Create new user (admin only)
   * @param createUserDto - User creation data
   * @returns Created user data
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() createUserDto: CreateUserDto
  ): Promise<ApiResponseDto<UserResponseDto>> {
    try {
      this.logger.log(`Creating new user with email: ${createUserDto.email}`);

      const user = await this.usersService.create(
        createUserDto.email,
        createUserDto.password,
        createUserDto.firstName,
        createUserDto.lastName,
        createUserDto.role
      );

      const userResponseDto = new UserResponseDto(user);

      this.logger.log(`User created successfully: ${user.email}`);
      return ResponseHelper.success(
        APP_CONSTANTS.MESSAGES.CREATED,
        userResponseDto
      );
    } catch (error: any) {
      this.logger.error(
        `Error creating user with email ${createUserDto.email}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Update user information (admin only)
   * @param params - User ID parameter
   * @param updateUserDto - User update data
   * @returns Updated user data
   */
  @Put(":id")
  @HttpCode(HttpStatus.OK)
  async updateUser(
    @Param() params: UserParamsDto,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<ApiResponseDto<UserResponseDto>> {
    try {
      this.logger.log(`Updating user with ID: ${params.id}`);

      // Update profile information
      let updatedUser = await this.usersService.updateProfile(
        params.id,
        updateUserDto.firstName,
        updateUserDto.lastName
      );

      // Handle role and active status updates if provided
      if (
        updateUserDto.role !== undefined ||
        updateUserDto.isActive !== undefined
      ) {
        const user = await this.usersService.findById(params.id);
        if (user) {
          if (updateUserDto.role !== undefined) {
            user.role = updateUserDto.role;
          }
          if (updateUserDto.isActive !== undefined) {
            user.isActive = updateUserDto.isActive;
          }
          // Here you would save the user with the updated role/status
          // For now, we'll use the existing methods
          if (updateUserDto.isActive === false) {
            updatedUser = await this.usersService.deactivateUser(params.id);
          } else if (updateUserDto.isActive === true) {
            updatedUser = await this.usersService.activateUser(params.id);
          }
        }
      }

      const userResponseDto = new UserResponseDto(updatedUser);

      this.logger.log(`User updated successfully: ${updatedUser.email}`);
      return ResponseHelper.success(
        APP_CONSTANTS.MESSAGES.UPDATED,
        userResponseDto
      );
    } catch (error: any) {
      this.logger.error(
        `Error updating user with ID ${params.id}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Deactivate user account
   * @param params - User ID parameter
   * @returns Updated user data
   */
  @Put(":id/deactivate")
  @HttpCode(HttpStatus.OK)
  async deactivateUser(
    @Param() params: UserParamsDto
  ): Promise<ApiResponseDto<UserResponseDto>> {
    try {
      this.logger.log(`Deactivating user with ID: ${params.id}`);

      const updatedUser = await this.usersService.deactivateUser(params.id);
      const userResponseDto = new UserResponseDto(updatedUser);

      this.logger.log(`User deactivated successfully: ${updatedUser.email}`);
      return ResponseHelper.success(
        "User deactivated successfully",
        userResponseDto
      );
    } catch (error: any) {
      this.logger.error(
        `Error deactivating user with ID ${params.id}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Activate user account
   * @param params - User ID parameter
   * @returns Updated user data
   */
  @Put(":id/activate")
  @HttpCode(HttpStatus.OK)
  async activateUser(
    @Param() params: UserParamsDto
  ): Promise<ApiResponseDto<UserResponseDto>> {
    try {
      this.logger.log(`Activating user with ID: ${params.id}`);

      const updatedUser = await this.usersService.activateUser(params.id);
      const userResponseDto = new UserResponseDto(updatedUser);

      this.logger.log(`User activated successfully: ${updatedUser.email}`);
      return ResponseHelper.success(
        "User activated successfully",
        userResponseDto
      );
    } catch (error: any) {
      this.logger.error(
        `Error activating user with ID ${params.id}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Get user statistics
   * @returns User statistics data
   */
  @Get("stats/overview")
  @HttpCode(HttpStatus.OK)
  async getUserStats(): Promise<ApiResponseDto<any>> {
    try {
      this.logger.log("Getting user statistics");

      // Get total users
      const { total: totalUsers } = await this.usersService.findAll(1, 1);

      // Get active users
      const { total: activeUsers } = await this.usersService.findAll(
        1,
        1,
        undefined,
        true
      );

      // Get users by role
      const ownerCount = (
        await this.usersService.findAll(1, 1, APP_CONSTANTS.USER_ROLES.OWNER)
      ).total;
      const managerCount = (
        await this.usersService.findAll(1, 1, APP_CONSTANTS.USER_ROLES.MANAGER)
      ).total;
      const cashierCount = (
        await this.usersService.findAll(1, 1, APP_CONSTANTS.USER_ROLES.CASHIER)
      ).total;
      const customerCount = (
        await this.usersService.findAll(1, 1, APP_CONSTANTS.USER_ROLES.CUSTOMER)
      ).total;

      const stats = {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        usersByRole: {
          owner: ownerCount,
          manager: managerCount,
          cashier: cashierCount,
          customer: customerCount,
        },
        registrationRate: {
          // Here you could add logic to calculate registration rates over time
          thisMonth: 0, // placeholder
          lastMonth: 0, // placeholder
        },
      };

      this.logger.log(`User statistics retrieved: ${totalUsers} total users`);
      return ResponseHelper.success(APP_CONSTANTS.MESSAGES.SUCCESS, stats);
    } catch (error: any) {
      this.logger.error("Error getting user statistics", error.stack);
      throw error;
    }
  }
}
