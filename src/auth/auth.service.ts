import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import { User } from 'src/user/user.entity';
import { UserDTO } from './user.dto';
import { Payload } from './payload.interface';
import { TokenResponseDto } from './dto/token.res.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  // async registerUser(newUser: UserDTO) {
  //   let userFind = await this.userService.findByFields({
  //     where: { username: newUser.username },
  //   });
  //   if (userFind) {
  //     throw new HttpException('Username aleady used!', HttpStatus.BAD_REQUEST);
  //   }
  //   return await this.userService.save(newUser);
  // }

  async validateUser(userDTO: UserDTO): Promise<TokenResponseDto | undefined> {
    let userFind: User | null = await this.userService.findByFields({
      where: { username: userDTO.username },
    });
    if (!userFind) {
      throw new UnauthorizedException('User not found');
    }
    const validatePassword = await bcrypt.compare(
      userDTO.password,
      userFind.password_hash,
    );
    if (!userFind || !validatePassword) {
      throw new UnauthorizedException();
    }
    const payload: Payload = { id: userFind.id, username: userFind.username };

    const accessToken = this.jwtService.sign(payload);
    const tokenResponse: TokenResponseDto = {
      accessToken,
    };

    return tokenResponse;
  }

  async tokenValidateUser(payload: Payload): Promise<User | null> {
    return await this.userService.findByFields({
      where: { id: payload.id },
    });
  }
}
