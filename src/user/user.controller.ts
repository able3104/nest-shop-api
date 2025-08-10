import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create.user.dto';
import { ChargeRequestDto } from './dto/charge.request.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register') // 회원가입
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get() // 회원 조회
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id') // 회원 상세조회
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }

  @Delete(':id') // 회원 탈퇴
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }

  @Post('charge') // 계좌 충전
  charge(@Body() dto: ChargeRequestDto) {
    return this.userService.charge(dto);
  }
}
