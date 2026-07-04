import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CacheModule } from '@nestjs/cache-manager';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

import { validateEnv } from './config/env.validation';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    // Session 2 (ENV): load + validate .env globally.
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),

    // Session 1 (Database Connection): async Mongoose connection using ENV.
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGODB_URI'),
      }),
    }),

    // Session 3 (Caching): global in-memory cache store.
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ttl: (config.get<number>('CACHE_TTL') ?? 30) * 1000, // cache-manager v5 uses ms
      }),
    }),

    AuthModule,
    UsersModule,
    ProductsModule,
  ],
  providers: [
    // Global auth: every route is protected unless marked @Public().
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    // Global RBAC: enforced when a route declares @Roles().
    { provide: APP_GUARD, useClass: RolesGuard },
    // Session 3: global interceptors for logging + response shaping.
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
  ],
})
export class AppModule {}
