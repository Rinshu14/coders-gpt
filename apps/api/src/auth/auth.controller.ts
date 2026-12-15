import {
  Body,
  Controller,
  Post,
  Res,
  Req,
  Get,
  UseGuards,
  Query,
} from '@nestjs/common';
import { CreateUserDTO, LoginUserDTO, verifyUserDTO } from './DTO/user.dto';
import { AuthService } from './auth.service';
import type { Response, Request } from 'express';
import { AuthGuard } from './guard/auth.guard';
import { CurrentUser } from 'src/auth/decorator/current-user.decorator';
import { JWTPayload } from 'src/common/types/jwtPayload.types';



@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('/signup')
  signupUser(@Body() createUser: CreateUserDTO) {
    return this.authService.signUpUser(createUser);
  }

  @Post('/login')
  loginUser(
    @Body() requestdata: LoginUserDTO,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.loginUser(requestdata, res);
  }
  @Get('/loginSSO')
  async loginSSO(
    @Body() requestdata: LoginUserDTO,
    @Res({ passthrough: true }) res: Response,
  ) {

    let authUrl = await this.authService.loginSSO(requestdata, res);
    return res.redirect(302, authUrl);
  }
  @Get('/googleConsentCallback')
  async googleConsentCallback(
    @Query('code') code: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    let { userAccessToken, userRefreshToken, userProfile } = await this.authService.googleConsentCallback(code, res);

    res.cookie('accessToken', userAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 1000,
    });
    res.cookie('refreshToken', userRefreshToken, {

      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 100,
    });
    return res.redirect(302, process.env.home_screen_url ?? "http://localhost:3000");
  }

  @Get('/verifyemail')
  verifyUser(@Query('token') token: string) {
    return this.authService.verifyUser(token);
  }

  @Post('/refresh')
  refreshToken(
    @Body() refreshToken: { refreshToken: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.refreshToken(refreshToken.refreshToken, res);
  }

  @Get('/logout')
  @UseGuards(AuthGuard)
  logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @CurrentUser() user: JWTPayload,
  ) {
    return this.authService.logout(res, user);
  }
}
