import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDTO, LoginUserDTO, verifyUserDTO } from './DTO/user.dto';
import { UserService } from 'src/user/user.service';
import { Logger } from '@nestjs/common';
import { userMapper } from './mappers/user.mapper';
import type { Response, Request } from 'express';
import { JwtService } from 'src/auth/jwt/jwt.service';
import { tokenTypes } from 'src/common/constants/app.constatnt';

// import { MailerService } from 'src/mailer/mailer.service';
import { User } from 'src/user/schemas/user.schema';
import APIResponse from 'src/common/DTO/api-response';
import { JWTPayload } from 'src/common/types/jwtPayload.types';
import { ConfigService } from '@nestjs/config';
import { configConstant } from 'src/common/constants/config.constants';
import { GoogleAuth } from './googleAuth';


type ts = Partial<User & { id: string }>;

@Injectable()
export class AuthService {
  logger: Logger;

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly googleAuth: GoogleAuth,
  ) {
    this.userService = userService;
    this.logger = new Logger(AuthService.name);
  }



  async signUpUser(user: CreateUserDTO) {

    const dbUser = await this.userService.createUser(user);
    const verificationToken = this.jwtService.getJwtToken(
      { id: dbUser._id.toString() },
      tokenTypes.Access,
    );
    this.userService.updateUser(dbUser._id.toString(), { verificationToken });
    // this.mailer.sendEmail(verificationToken, dbUser.email);
    return new APIResponse(
      'User created successfully . A verification mail is sent to your mail id plaese verify that and login',
      null,
      201,
    );
  }



  async loginSSO(requestData: LoginUserDTO, res: Response) {
    let authUrl = this.googleAuth.getAuthorizationUrl();
    //redirect user to this url
    return authUrl;
  }

  async googleConsentCallback(code: string, res: Response) {
    let { accessToken, refreshToken, userData } = await this.googleAuth.getToken(code);
    //save access token and refresh token in db
    let user = await this.userService.findUserByEmail(userData.email);
    if (!user) {
      //create user 
      let userCreationData = { fName: userData.firstName, lName: userData.lastName, email: userData.email, password: "", theme: "light", verificationToken: "", isVerified: true }
      let user = await this.userService.createUser(userCreationData)
    }
    //get user info from id token and and create a jwt token
    let userAccessToken = this.jwtService.getJwtToken({ id: user._id.toString(), email: user.email }, tokenTypes.Access)
    let userRefreshToken = this.jwtService.getJwtToken({ id: user._id.toString() }, tokenTypes.Refresh)
    return { userAccessToken, userRefreshToken }
  }

  // async refreshToken(refreshToken: string, res: Response) {
  //   const data = this.jwtService.verifyToken(refreshToken) as { id: string };
  //   const user = await this.userService.findUserById(data.id);
  //   if (user?.refreshToken !== refreshToken) {
  //     throw new BadRequestException('Refresh token is not valid');
  //   }
  //   const accessToken = this.jwtService.getJwtToken(
  //     { id: user._id.toString() },
  //     tokenTypes.Access,
  //   );
  //   const newRefreshToken = this.jwtService.getJwtToken(
  //     { id: user._id.toString() },
  //     tokenTypes.Refresh,
  //   );
  //   await this.userService.updateUser(user._id.toString(), {
  //     refreshToken: refreshToken,
  //   });
  //   res.cookie('accessToken', accessToken, {
  //     httpOnly: true,
  //     // sameSite: 'strict',

  //     maxAge: 24 * 60 * 60 * 1000,
  //     //maxAge:config
  //   });
  //   res.cookie('refreshToken', newRefreshToken, {
  //     httpOnly: true,
  //     //sameSite: 'strict',
  //     maxAge: 2 * 24 * 60 * 60 * 1000,
  //   });
  //   return new APIResponse(
  //     'New access token generated successfully',
  //     { refreshToken: newRefreshToken },
  //     200,
  //   );
  // }

  async logout(res: Response, user: JWTPayload) {
    this.userService.updateUser(user.id.toString(), { refreshToken: '' });
    res.cookie('accessToken', '', { maxAge: 0, httpOnly: true });
    res.cookie('refreshToken', '', { maxAge: 0, httpOnly: true });
    res.setHeader('clear-site-data', '"cache", "cookies" , "storage"');
    return new APIResponse('User logged out successfully', null, 200);
  }
}
