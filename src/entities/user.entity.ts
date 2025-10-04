import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";
import { Exclude } from "class-transformer";
import { APP_CONSTANTS } from "../common/constants";

/**
 * User entity representing users in the system
 * Includes authentication and profile information
 */
@Entity("users")
@Index("IDX_USER_EMAIL", ["email"])
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ unique: true, length: 255 })
  @Index("IDX_USER_EMAIL_UNIQUE", { unique: true })
  email!: string;

  @Column({ length: 255 })
  @Exclude()
  password!: string;

  @Column({
    nullable: true,
    length: APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH,
    name: "first_name",
  })
  firstName?: string;

  @Column({
    nullable: true,
    length: APP_CONSTANTS.VALIDATION.NAME_MAX_LENGTH,
    name: "last_name",
  })
  lastName?: string;

  @Column({
    type: "enum",
    enum: Object.values(APP_CONSTANTS.USER_ROLES),
    default: APP_CONSTANTS.USER_ROLES.CUSTOMER,
    name: "user_role",
  })
  role!: string;

  @Column({
    type: "varchar",
    nullable: true,
    length: 255,
    name: "reset_password_token",
  })
  @Exclude()
  resetPasswordToken?: string | null;

  @Column({
    type: "timestamp",
    nullable: true,
    name: "reset_password_expires",
  })
  @Exclude()
  resetPasswordExpires?: Date | null;

  @Column({
    type: "boolean",
    default: true,
    name: "is_active",
  })
  isActive!: boolean;

  @Column({
    type: "timestamp",
    nullable: true,
    name: "last_login_at",
  })
  lastLoginAt?: Date;

  @CreateDateColumn({
    type: "timestamp",
    name: "created_at",
  })
  createdAt!: Date;

  @UpdateDateColumn({
    type: "timestamp",
    name: "updated_at",
  })
  updatedAt!: Date;

  /**
   * Get user's full name
   */
  get fullName(): string {
    return (
      `${this.firstName || ""} ${this.lastName || ""}`.trim() || this.email
    );
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: string): boolean {
    return this.role === role;
  }

  /**
   * Check if reset token is valid and not expired
   */
  isResetTokenValid(): boolean {
    return !!(
      this.resetPasswordToken &&
      this.resetPasswordExpires &&
      this.resetPasswordExpires > new Date()
    );
  }
}
