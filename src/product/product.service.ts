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

  async create(dto: CreateRequestDto, user: any): Promise<Product> {
    const seller = await this.userService.findOne(user.id);
    if (seller.type !== UserType.SELLER) {
      throw new BadRequestException('Only sellers can register products.');
    }

    const newProduct = this.productsRepository.create({
      ...dto,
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

  async remove(id: number, user: any): Promise<void> {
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

  async purchase(dto: PurchaseRequestDto, user: any): Promise<Product> {
    const { productId, quantity } = dto; // AuthGuard를 통해 이미 인증된 사용자 정보를 사용합니다.
    const buyer = await this.userService.findOne(user.id);
    if (buyer.type !== UserType.BUYER) {
      throw new BadRequestException('Only buyers can purchase products.');
    }

    const product = await this.findOne(productId);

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
  } // 이 함수는 이제 purchase 메서드에서는 사용되지 않습니다.

  private async AuthenticationUser(username: string, password: string) {
    const user = await this.userService.findByUsername(username);
    if (!user || user.password_hash !== password) {
      throw new BadRequestException('Authentication failed.'); //인증 실패
    }
    return user;
  }
}
