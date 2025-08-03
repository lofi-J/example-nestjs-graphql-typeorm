import { NotFoundException } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Resolver(() => User)
export class UserResolver {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  @Query(() => [User])
  async getAllUsers(): Promise<User[]> {
    console.log('🔍 getAllUsers 쿼리 실행');

    const users = await this.userRepository.find();
    console.log('📊 조회된 사용자 수:', users.length);
    console.log('👥 사용자 데이터:', users);

    return users;
  }

  @Query(() => User, { nullable: true })
  async getUserByRealName(
    @Args('real_name') realName: string,
  ): Promise<User | null> {
    console.log('🔍 getUserByRealName 쿼리 실행:', realName);

    const user = await this.userRepository.findOne({
      where: { real_name: realName },
    });

    console.log('👤 조회된 사용자:', user);

    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  @Mutation(() => User)
  async createUser(
    @Args('email') email: string,
    @Args('real_name') real_name: string,
    @Args('phone_number') phone_number: string,
    @Args('thumbnail_url') thumbnail_url: string,
  ): Promise<User> {
    console.log('➕ createUser 뮤테이션 실행:', {
      email,
      real_name,
      phone_number,
      thumbnail_url,
    });

    const user = this.userRepository.create({
      email,
      real_name,
      phone_number,
      thumbnail_url,
    });

    const savedUser = await this.userRepository.save(user);
    console.log('✅ 저장된 사용자:', savedUser);

    return savedUser;
  }
}
