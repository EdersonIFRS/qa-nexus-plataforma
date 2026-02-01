import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { config } from '../config';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/requestValidator';
import { registerSchema, loginSchema } from '../utils/validationSchemas';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Generate JWT token
const generateToken = (userId: string, email: string) => {
  return jwt.sign(
    { userId, email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
};

// Register
router.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { email, password, name } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'User already exists',
        code: 'DUPLICATE_ERROR',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    });

    const token = generateToken(user.id, user.email);

    // Create default team for new user
    const team = await prisma.team.create({
      data: {
        name: `${name || 'My'} Team`,
        slug: `team-${user.id.slice(0, 8)}`,
        members: {
          create: {
            userId: user.id,
            role: 'OWNER',
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: {
        user,
        token,
        team,
      },
    });
  })
);

// Login
router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        code: 'UNAUTHORIZED',
      });
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        code: 'UNAUTHORIZED',
      });
    }

    const token = generateToken(user.id, user.email);

    // Get user's teams
    const teams = await prisma.teamMember.findMany({
      where: { userId: user.id },
      include: {
        team: true,
      },
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
        },
        token,
        teams: teams.map(t => ({
          ...t.team,
          role: t.role,
        })),
      },
    });
  })
);

// Google OAuth
router.post(
  '/google',
  asyncHandler(async (req, res) => {
    const { accessToken, user: googleUser } = req.body;

    if (!accessToken || !googleUser?.email) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Google credentials',
      });
    }

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { email: googleUser.email },
    });

    if (!user) {
      // Create new user from Google
      user = await prisma.user.create({
        data: {
          email: googleUser.email,
          name: googleUser.name,
          avatarUrl: googleUser.picture,
          emailVerified: new Date(),
        },
      });

      // Create default team
      await prisma.team.create({
        data: {
          name: `${googleUser.name || 'My'} Team`,
          slug: `team-${user.id.slice(0, 8)}`,
          members: {
            create: {
              userId: user.id,
              role: 'OWNER',
            },
          },
        },
      });
    } else {
      // Update avatar if changed
      if (googleUser.picture && user.avatarUrl !== googleUser.picture) {
        await prisma.user.update({
          where: { id: user.id },
          data: { avatarUrl: googleUser.picture },
        });
      }
    }

    const token = generateToken(user.id, user.email);

    // Get user's teams
    const teams = await prisma.teamMember.findMany({
      where: { userId: user.id },
      include: {
        team: true,
      },
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
        },
        token,
        teams: teams.map(t => ({
          ...t.team,
          role: t.role,
        })),
      },
    });
  })
);

// Get current user
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        githubUsername: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const teams = await prisma.teamMember.findMany({
      where: { userId: user.id },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            slug: true,
            avatarUrl: true,
            plan: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: {
        user,
        teams: teams.map(t => ({
          ...t.team,
          role: t.role,
        })),
      },
    });
  })
);

// Logout
router.post('/logout', authenticate, asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
}));

export default router;
