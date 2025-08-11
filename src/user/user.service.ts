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

  async create(
    createUserDto: CreateUserDto,
  ): Promise<{ user: User; accessToken: string }> {
    const existingUser = await this.usersRepository.findOne({
      where: { username: createUserDto.username },
    });
    if (existingUser) {
      throw new BadRequestException('Username already exists.');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10); // newUser 객체 생성 시 해시된 비밀번호 할당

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

  async findUser(id: number): Promise<Partial<User>> {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'username', 'type'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found.`);
    }
    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { username } });
  }

  async remove(user: any): Promise<void> {
    const result = await this.usersRepository.delete(user.id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID "${user.id}" not found.`);
    }
  }

  async charge(dto: ChargeRequestDto, user: any): Promise<User> {
    const { amount } = dto;
    const authenticatedUser = await this.usersRepository.findOne({
      where: { id: user.id },
    });
    if (!authenticatedUser) {
      throw new BadRequestException('Authentication failed.');
    }

    if (amount <= 0) {
      throw new BadRequestException('Charge amount must be a positive number.');
    }

    authenticatedUser.bankbook += amount;
    return this.usersRepository.save(authenticatedUser);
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
