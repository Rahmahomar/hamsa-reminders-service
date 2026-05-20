import jwt from "jsonwebtoken";

const token = jwt.sign(
  {
    sub: {
      id: "user-1",
    },
  },
  "supersecret"
);

console.log(token);