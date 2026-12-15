import { CanActivate, ExecutionContext, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "../jwt/jwt.service";

@Injectable()
export class AuthGuard implements CanActivate {

    constructor(private readonly jwtService: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {

            let req = context.switchToHttp().getRequest()
            let jwtData = this.jwtService.verifyToken(req.cookies.accessToken)
            let userData = jwtData
            //if (!user) return false// let user = await this.userService.findUserById(userId)
            req['user'] = userData
            //console.log("userData", userData);
            return true
        }
        catch (ex) {

            console.log("auth guard error ", ex);
            if (ex.message === "Invalid credentials") {
                //delete cookies in response
                let res = context.switchToHttp().getResponse()
                res.clearCookie('accessToken')
                throw new UnauthorizedException("Invalid credentials")
            }
            throw new InternalServerErrorException("Internal Server error")
        }

    }
}