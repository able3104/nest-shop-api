import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { ProductModule } from './product/product.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mariadb',
      host: 'localhost',
      port: 3306,
      username: 'qwer',
      password: '3104',
      database: 'test',
      autoLoadEntities: true,
      synchronize: true, // 개발 단계에서만 true로 설정. 운영 환경에서는 false로 해야 합니다.
    }),
    UserModule,
    ProductModule,
    AuthModule,
  ],
})
export class AppModule {}
