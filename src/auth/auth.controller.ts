import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { UserDTO } from './user.dto';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // @Post('/register')
  // async registerAccount(
  //   @Req() req: Request,
  //   @Body() userDTO: UserDTO,
  // ): Promise<any> {
  //   return await this.authService.registerUser(userDTO);
  // }

  @Post('login')
  async login(@Body() userDTO: UserDTO, @Res() res: Response): Promise<any> {
    const jwt = await this.authService.validateUser(userDTO);
    if (!jwt) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    res.setHeader('Authorization', 'Bearer ' + jwt.accessToken);

    // return res.json(jwt);
    return res.status(200).json({});
  }

  @Get('authenticate')
  @UseGuards(AuthGuard)
  isAuthenticated(@Req() req: Request): any {
    const user: any = req.user;
    return user;
  }
}
