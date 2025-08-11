import {
  Controller,
  Post,
  Body,
  Param,
  Delete,
  Get,
  Patch,
  BadRequestException,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateRequestDto } from './dto/create.request.dto';
import { DeleteRequestDto } from './dto/delete.request.dto';
import { PurchaseRequestDto } from './dto/purchase.request.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import type { Request } from 'express';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post() // 상품 등록
  @UseGuards(AuthGuard)
  create(@Body() dto: CreateRequestDto, @Req() req: Request) {
    return this.productService.create(dto, req.user);
  }

  @Get() // 상품 조회
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id') // 상품 상세 조회
  findOne(@Param('id') id: string) {
    return this.productService.findOne(+id);
  }

  @Delete(':id') // 상품 삭제
  @UseGuards(AuthGuard)
  remove(@Param('id') id: string, @Req() req: Request) {
    return this.productService.remove(+id, req.user);
  }

  @Patch('purchase') // 구매하기
  @UseGuards(AuthGuard)
  purchase(@Body() dto: PurchaseRequestDto, @Req() req: Request) {
    return this.productService.purchase(dto, req.user);
  }
}
