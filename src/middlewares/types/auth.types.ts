export type JwtPayload = {
  sub: {
    id: string;
    email?: string;
  };
};

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
