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
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateRequestDto } from './dto/create.request.dto';
import { DeleteRequestDto } from './dto/delete.request.dto';
import { PurchaseRequestDto } from './dto/purchase.request.dto';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post() // 상품 등록
  create(@Body() dto: CreateRequestDto) {
    return this.productService.create(dto);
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
  remove(@Param('id') id: string, @Body() dto: DeleteRequestDto) {
    return this.productService.remove(+id, dto);
  }

  @Patch('purchase') // 구매하기
  purchase(@Body() dto: PurchaseRequestDto) {
    return this.productService.purchase(dto);
  }
}
