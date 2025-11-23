import jwt from "jsonwebtoken";
import prisma from "../utils/prisma.js";
import { json } from "zod";

export const AuthMiddleware = async (req, res, next) => {
  const JWT_secret = process.env.JWT_secret;

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization header missing, Token is`nt given yet",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_secret);

    // res.status(200).json({ message: decoded.id });

    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    req.user = {
      id: currentUser.id,
      fullname: currentUser.name,
      username: currentUser.username,
      email: currentUser.email,
      image: currentUser.image,
      bio: currentUser.bio,
    };

    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Down" });
  }
};
