import {
  Controller,
  Post,
  Body,
  Param,
  Delete,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create.user.dto';
import { ChargeRequestDto } from './dto/charge.request.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import type { Request } from 'express';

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
    return this.userService.findUser(+id);
  }

  @Delete() // 회원 탈퇴
  @UseGuards(AuthGuard)
  remove(@Req() req: Request) {
    return this.userService.remove(req.user);
  }

  @Post('charge') // 계좌 충전
  @UseGuards(AuthGuard)
  charge(@Body() dto: ChargeRequestDto, @Req() req: Request) {
    return this.userService.charge(dto, req.user);
  }
}
