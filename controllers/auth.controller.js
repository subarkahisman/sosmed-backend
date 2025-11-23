import * as z from "zod";
import prisma from "../utils/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const RegisterUser = async (req, res) => {
  const { username, email, password, fullname } = req.body;

  try {
    // Validation schema using Zod
    const userSchema = z.object({
      fullname: z
        .string()
        .min(6, "Fullname must be at least 6 characters long"),
      username: z
        .string()
        .min(6, "Username must be at least 6 characters long"),
      email: z.email(
        "Invalid format for email address, the correct format is name@email.com"
      ),
      password: z
        .string()
        .min(8, "Password must be at least 8 characters long"),
    });

    const validated = userSchema.parse(req.body);

    const emailExisting = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (emailExisting) {
      return res.status(400).json({ error: "Email already in use" });
    }

    const usernameExisting = await prisma.user.findUnique({
      where: { username: validated.username },
    });

    if (usernameExisting) {
      return res.status(400).json({ error: "Username already in use" });
    }

    // Hash the password before saving
    const salt = await bcrypt.genSaltSync();
    const hashedPassword = await bcrypt.hash(validated.password, salt);

    const newUser = await prisma.user.create({
      data: {
        fullname: validated.fullname,
        username: validated.username,
        email: validated.email,
        password: hashedPassword,
      },
    });

    const token = jwt.sign({ id: newUser.id }, jwt, { expiresIn: "6d" });

    return res.status(201).json({
      message: "User registered successfully",
      data: {
        id: newUser.id,
        fullname: newUser.name,
        username: newUser.username,
        email: newUser.email,
        image: newUser.image,
        bio: newUser.bio,
      },
      token: token,
    });
  } catch (error) {
    if (error instanceof Error && "issues" in error) {
      const errors = error.issues.map((i) => i.message);
      return res.status(400).json({ message: errors });
    }

    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const LoginUser = async (req, res) => {
  try {
    // validation and authentication logic goes here
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const emailExisting = await prisma.user.findUnique({
      where: { email },
    });

    if (!emailExisting) {
      return res
        .status(400)
        .json({ message: "Email is not registered yet. please register !" });
    }

    // bandingkan password login user di database dengan bcrypt

    const comparePassword = bcrypt.compareSync(
      password,
      emailExisting.password
    );

    if (!comparePassword) {
      return res.status(400).json({ message: "Invalid user password" });
    }
    // buat jwt lalu simpan id user di jwt
    const jwtkey = process.env.JWT_SECRET; // TODO: get JWT token here

    const token = jwt.sign({ id: emailExisting.id }, jwtkey, {
      expiresIn: "6d",
    });

    // response sukses login

    return res.status(201).json({
      message: "Login User Ssuccessfully",
      data: {
        id: emailExisting.id,
        fullname: emailExisting.name,
        username: emailExisting.username,
        email: emailExisting.email,
        image: emailExisting.image,
        bio: emailExisting.bio,
      },
      token: token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const GetCurrentUser = async (req, res) => {
  res.status(200).json({ message: "Get User Successfully", user: req.user });
};
