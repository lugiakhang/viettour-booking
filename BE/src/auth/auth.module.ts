import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './jwt.strategy.js';
import { RolesGuard } from './guards/roles.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    // registerAsync + ConfigService thay vì process.env trực tiếp: import tĩnh của
    // AuthModule được Node đánh giá trước khi ConfigModule.forRoot() ở AppModule kịp
    // nạp .env, nên JwtModule.register({ secret: process.env.JWT_SECRET }) luôn nhận
    // undefined và rơi về secret mặc định lúc KÝ token, trong khi JwtStrategy (chạy ở
    // giai đoạn DI, sau khi .env đã nạp xong) lại dùng đúng secret thật lúc XÁC MINH —
    // lệch secret khiến mọi token vừa ký xong đều bị từ chối ngay khi xác minh lại.
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') ?? 'dev_secret_change_me',
        signOptions: { expiresIn: '7d' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, RolesGuard],
  exports: [AuthService],
})
export class AuthModule {}
