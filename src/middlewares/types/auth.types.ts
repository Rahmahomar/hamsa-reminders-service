export type JwtPayload = {
  sub: {
    id: string;
  };
};

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
