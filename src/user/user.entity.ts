import { Product } from 'src/product/product.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';

export enum UserType {
  BUYER = 'buyer',
  SELLER = 'seller',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  username: string;

  @Column()
  password_hash: string;

  @Column({
    type: 'enum',
    enum: UserType,
    default: UserType.BUYER,
  })
  type: UserType;

  @Column({ default: 0 }) // 통장(bankbook) 컬럼 추가
  bankbook: number;

  @OneToMany(() => Product, (product) => product.seller, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  products: Product[];
}
