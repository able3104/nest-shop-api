import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, Repository } from 'typeorm';
import { User, UserType } from './user.entity';
import { CreateUserDto } from './dto/create.user.dto';
import { ChargeRequestDto } from './dto/charge.request.dto';
import { JwtService } from '@nestjs/jwt';
import { UserDTO } from 'src/auth/user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  // src/user/user.service.ts

  async create(
    createUserDto: CreateUserDto,
  ): Promise<{ user: User; accessToken: string }> {
    const existingUser = await this.usersRepository.findOne({
      where: { username: createUserDto.username },
    });
    if (existingUser) {
      throw new BadRequestException('Username already exists.');
    }

    // 비밀번호 해시 처리
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // newUser 객체 생성 시 해시된 비밀번호 할당
    const newUser = this.usersRepository.create({
      ...createUserDto,
      password_hash: hashedPassword,
    });

    const savedUser = await this.usersRepository.save(newUser);

    const payload = { username: savedUser.username, sub: savedUser.id };
    const accessToken = this.jwtService.sign(payload);

    return { user: savedUser, accessToken };
  }

  findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found.`);
    }
    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { username } });
  }

  async remove(id: number): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID "${id}" not found.`);
    }
  }

  async charge(dto: ChargeRequestDto): Promise<User> {
    const { username, password, amount } = dto;

    const user = await this.usersRepository.findOne({ where: { username } });
    if (!user || user.password_hash !== password) {
      throw new BadRequestException('Authentication failed.'); //인증 실패
    }

    if (amount <= 0) {
      throw new BadRequestException('Charge amount must be a positive number.');
    }

    user.bankbook += amount;
    return this.usersRepository.save(user);
  }

  async findByFields(options: FindOneOptions<User>): Promise<User | null> {
    return await this.usersRepository.findOne(options);
  }

  async save(userDTO: UserDTO): Promise<UserDTO | undefined> {
    await this.transformPassword(userDTO);
    console.log(userDTO);
    return await this.usersRepository.save(userDTO);
  }

  async transformPassword(user: UserDTO): Promise<void> {
    user.password = await bcrypt.hash(user.password, 10);
    return Promise.resolve();
  }
}
