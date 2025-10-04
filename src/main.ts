import { NestFactory } from "@nestjs/core";
import { ValidationPipe, Logger } from "@nestjs/common";
import { AppModule } from "./app.module";
import { BackendData } from "./settings";

/**
 * Bootstrap function to start the NestJS application
 * Configures global pipes, CORS, and other middleware
 */
async function bootstrap() {
  const logger = new Logger("Main.ts Bootstrap");

  try {
    // Create NestJS application
    const app = await NestFactory.create(AppModule, {
      logger: ["error", "warn", "log", "debug", "verbose"],
    });

    // Configure global validation pipe with detailed options
    app.useGlobalPipes(
      new ValidationPipe({
        // Remove properties that don't have decorators
        whitelist: true,
        // Throw error if non-whitelisted properties are present
        forbidNonWhitelisted: true,
        // Transform payloads to be objects typed according to their DTO classes
        transform: true,
        // Transform primitive types
        transformOptions: {
          enableImplicitConversion: true,
        },
        // Provide detailed error messages
        disableErrorMessages: false,
        // Validate each item in arrays
        validateCustomDecorators: true,
      })
    );

    // Configure CORS with detailed options
    app.enableCors({
      origin: process.env.FRONTEND_URL || [
        "http://localhost:3000",
        "http://localhost:3001",
      ],
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "Accept"],
      credentials: true,
    });

    // Set global prefix for API routes
    app.setGlobalPrefix("api/v1");

    // Get port from configuration
    const port = BackendData.APP_PORT;

    // Start the application
    await app.listen(port);

    logger.log(`🚀 Application is running on: http://localhost:${port}`);
    logger.log(`🔗 API Base URL: http://localhost:${port}/api/v1`);
    logger.log(`📖 Auth endpoints: http://localhost:${port}/api/v1/auth`);
    logger.log(`👥 Users endpoints: http://localhost:${port}/api/v1/users`);
    logger.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  } catch (error) {
    logger.error("Failed to start application", error);
    process.exit(1);
  }
}

bootstrap();
