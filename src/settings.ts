export const BackendData = {
  APP_PORT: 3111,
  DB_HOST: process.env.DB_HOST || "localhost",
  DB_PORT: Number(process.env.DB_PORT) || 3306,
  DB_USERNAME: process.env.DB_USERNAME || "root",
  DB_PASSWORD: process.env.DB_PASSWORD || "",
  DB_DATABASE: process.env.DB_DATABASE || "DB Name",
  DB_SYNC: false,
  JWT_SECRET:
    process.env.JWT_SECRET ||
    "Kavindara9k8LJ2v5F7xN2m8Q9pL6T1v4R3yP8k9J2m5F6xN7qL8T3v2R1yP9k8J6m4FCool",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",
};
