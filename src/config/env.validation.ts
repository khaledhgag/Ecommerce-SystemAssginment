import { plainToInstance } from 'class-transformer';
import { IsNumber, IsString, MinLength, validateSync } from 'class-validator';

/**
 * Session 2 (ENV): validate environment variables at startup so the app
 * fails fast with a clear message instead of crashing later at runtime.
 */
export class EnvironmentVariables {
  @IsNumber()
  PORT: number;

  @IsString()
  MONGODB_URI: string;

  @IsString()
  @MinLength(8, { message: 'JWT_SECRET must be at least 8 characters long' })
  JWT_SECRET: string;

  @IsString()
  JWT_EXPIRES_IN: string;

  @IsNumber()
  CACHE_TTL: number;
}

export function validateEnv(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(
      `Invalid environment variables:\n${errors
        .map((e) => Object.values(e.constraints ?? {}).join(', '))
        .join('\n')}`,
    );
  }

  return validatedConfig;
}
