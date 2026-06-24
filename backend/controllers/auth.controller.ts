import { Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/jwt.config";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export class AuthController {
  static async signup(req: any, res: Response): Promise<void> {
    try {
      const { name, email, password, address, role = "user" } = req.body;

      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        res.status(400).json({
          success: false,
          message: "Registration failed. Email is already registered.",
          errors: [{ field: "email", message: "Email is already in use." }],
        });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const newUser = await prisma.user.create({
        data: {
          name,
          email,
          password: passwordHash,
          address,
          role,
        },
      });

      const token = jwt.sign(
        {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
        },
        JWT_SECRET,
        {
          expiresIn: JWT_EXPIRES_IN,
        } as jwt.SignOptions
      );

      res.status(201).json({
        success: true,
        message: "User signed up successfully.",
        data: {
          token,
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            address: newUser.address,
            role: newUser.role,
          },
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async login(req: any, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: "Email and password are required.",
        });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
        return;
      }

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        JWT_SECRET,
        {
          expiresIn: JWT_EXPIRES_IN,
        } as jwt.SignOptions
      );

      res.status(200).json({
        success: true,
        message: "Login successful.",
        data: {
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            address: user.address,
            role: user.role,
          },
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async changePassword(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const { oldPassword, newPassword } = req.body;

      if (!req.user) {
        res.status(401).json({
          success: false,
          message: "Unauthorized.",
        });
        return;
      }

      const dbUser = await prisma.user.findUnique({
        where: {
          id: Number(req.user.id),
        },
      });

      if (!dbUser) {
        res.status(404).json({
          success: false,
          message: "User not found.",
        });
        return;
      }

      const isMatch = await bcrypt.compare(
        oldPassword,
        dbUser.password
      );

      if (!isMatch) {
        res.status(400).json({
          success: false,
          message: "Password change failed.",
          errors: [
            {
              field: "oldPassword",
              message: "Incorrect current password.",
            },
          ],
        });
        return;
      }

      const newPasswordHash = await bcrypt.hash(newPassword, 10);

      await prisma.user.update({
        where: {
          id: Number(req.user.id),
        },
        data: {
          password: newPasswordHash,
        },
      });

      res.status(200).json({
        success: true,
        message: "Password updated successfully.",
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async logout(req: any, res: Response): Promise<void> {
    res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  }

  static async me(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: "Unauthorized.",
        });
        return;
      }

      const user = await prisma.user.findUnique({
        where: {
          id: Number(req.user.id),
        },
      });

      if (!user) {
        res.status(404).json({
          success: false,
          message: "User not found.",
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            address: user.address,
            role: user.role,
          },
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}