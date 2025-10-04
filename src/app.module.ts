import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { APP_FILTER } from "@nestjs/core";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { BackendData } from "./settings";
import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: "mysql",
        host: configService.get<string>("DB_HOST", BackendData.DB_HOST),
        port: configService.get<number>("DB_PORT", BackendData.DB_PORT),
        username: configService.get<string>(
          "DB_USERNAME",
          BackendData.DB_USERNAME
        ),
        password: configService.get<string>(
          "DB_PASSWORD",
          BackendData.DB_PASSWORD
        ),
        database: configService.get<string>(
          "DB_DATABASE",
          BackendData.DB_DATABASE
        ),
        entities: [__dirname + "/**/*.entity{.ts,.js}"],
        synchronize: configService.get<boolean>("DB_SYNC", BackendData.DB_SYNC),
        logging: process.env.NODE_ENV === "development",
      }),
    }),
    AuthModule,
    UsersModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
