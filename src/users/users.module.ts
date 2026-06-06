import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { EmailNormalizer } from './email-normalizer';
import { EMAIL_NORMALIZER, USERS_STORE } from './users.constants';

// 10
const usersStore = { users: [], nextId: 1 };

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    // 6
    { provide: USERS_STORE, useValue: usersStore },
    // 6
    { provide: EMAIL_NORMALIZER, useClass: EmailNormalizer },
  ]
})
export class UsersModule {}
