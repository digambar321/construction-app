import jwt from "jsonwebtoken";

export const signToken = (user) => {
  const secret = process.env.JWT_SECRET || "build-vihar-dev-secret";
  return jwt.sign(
    {
      id: user._id,
      companyId: user.companyId,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    secret,
    { expiresIn: "7d" }
  );
};

export const verifyToken = (token) => {
  const secret = process.env.JWT_SECRET || "build-vihar-dev-secret";
  return jwt.verify(token, secret);
};
