import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

import { Request } from 'express';

const cookieExtractor = (req: Request) => {
  let token = null;
  if (req && req.headers && req.headers.cookie) {
    const cookies = req.headers.cookie.split(';').reduce((res, c) => {
      const trimmed = c.trim();
      const firstEq = trimmed.indexOf('=');
      if (firstEq !== -1) {
        const key = trimmed.substring(0, firstEq);
        const val = trimmed.substring(firstEq + 1);
        try {
          res[key] = decodeURIComponent(val);
        } catch {
          res[key] = val;
        }
      }
      return res;
    }, {} as Record<string, string>);
    token = cookies['access_token'];
  }
  return token;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        cookieExtractor,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', ''),
    });
  }

  async validate(payload: any) {
    // 🚨 EMERGENCY BYPASS SUPPORT
    if (payload.sub === '00000000-0000-0000-0000-000000000000') {
      return {
        id: '00000000-0000-0000-0000-000000000000',
        email: 'superadmin@nexpress.com',
        fullName: 'Emergency Super Admin',
        siteId: 'default-site',
        role: { id: 'admin-role', name: 'ADMIN', permissions: [{ id: 'all', name: 'all' }] },
        mfaVerified: true,
      };
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return { ...user, mfaVerified: payload.mfaVerified };
  }
}
