import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { UserService } from '../user/user.service';
import { User, UserType } from '../user/user.entity';
import { CreateRequestDto } from './dto/create.request.dto';
import { DeleteRequestDto } from './dto/delete.request.dto';
import { PurchaseRequestDto } from './dto/purchase.request.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    private readonly userService: UserService,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(dto: CreateRequestDto): Promise<Product> {
    const { username, password, ...productData } = dto;
    const seller = await this.AuthenticationUser(username, password);

    if (seller.type !== UserType.SELLER) {
      throw new BadRequestException('Only sellers can register products.');
    }

    const newProduct = this.productsRepository.create({
      ...productData,
      seller,
    });
    return this.productsRepository.save(newProduct);
  }

  findAll(): Promise<Product[]> {
    return this.productsRepository.find({ relations: ['seller'] });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['seller'],
    });
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found.`);
    }
    return product;
  }

  async remove(id: number, dto: DeleteRequestDto): Promise<void> {
    const { username, password } = dto;
    const user = await this.AuthenticationUser(username, password);

    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['seller'],
    });
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found.`);
    }

    if (product.seller.id !== user.id) {
      throw new BadRequestException(
        'You do not have permission to delete this product.',
      );
    }
    await this.productsRepository.delete(id);
  }

  async purchase(dto: PurchaseRequestDto): Promise<Product> {
    const { productId, username, password, quantity } = dto;
    const buyer = await this.AuthenticationUser(username, password);
    if (!buyer) {
      throw new NotFoundException('Buyer not found.');
    }

    if (buyer.type !== UserType.BUYER) {
      throw new BadRequestException('Only buyers can purchase products.');
    }

    const product = await this.findOne(productId);
    if (!product) {
      throw new NotFoundException(`Product with ID "${productId}" not found.`);
    }
    if (quantity <= 0) {
      throw new BadRequestException(
        'Purchase quantity must be a positive number.',
      );
    }
    if (product.stock < quantity) {
      throw new BadRequestException('Not enough stock available.');
    }

    const totalPrice = product.price * quantity;
    if (buyer.bankbook < totalPrice) {
      throw new BadRequestException('Not enough balance in bankbook.');
    }

    buyer.bankbook -= totalPrice;
    product.seller.bankbook += totalPrice;
    product.stock -= quantity;

    await this.usersRepository.save(buyer);
    await this.usersRepository.save(product.seller);
    return this.productsRepository.save(product);
  }

  // 사용자 인증
  private async AuthenticationUser(username: string, password: string) {
    const user = await this.userService.findByUsername(username);
    if (!user || user.password_hash !== password) {
      throw new BadRequestException('Authentication failed.'); //인증 실패
    }
    return user;
  }
}
