import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import session from "express-session";
import MemoryStore from "memorystore";
import nodemailer from "nodemailer";
import { storage } from "./storage";
import { insertUserSchema, insertUrgeSchema, insertFavoriteSchema, insertAccountabilityPartnerSchema } from "@shared/schema";

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

interface AuthenticatedRequest extends Request {
  session: session.Session & Partial<session.SessionData> & { userId: string };
}

const MemoryStoreSession = MemoryStore(session);

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(session({
    store: new MemoryStoreSession({
      checkPeriod: 86400000, // prune expired entries every 24h
    }),
    secret: process.env.SESSION_SECRET || "betfree-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      secure: process.env.NODE_ENV === "production",
    },
  }));

  // Email transporter setup
  const emailTransporter = nodemailer.createTransport({
    host: process.env.EMAIL_SMTP || 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // Auth middleware
  const requireAuth = (req: AuthenticatedRequest, res: Response, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  };

  // Auth routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      // Transform startDate if it's a string
      const bodyData = {
        ...req.body,
        startDate: typeof req.body.startDate === 'string' ? new Date(req.body.startDate) : req.body.startDate
      };
      
      const userData = insertUserSchema.parse(bodyData);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      req.session.userId = user.id;
      res.json({ user: { id: user.id, email: user.email } });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(400).json({ message: "Invalid user data", error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      res.json({ user: { id: user.id, email: user.email } });
    } catch (error) {
      res.status(500).json({ message: "Login failed", error });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Calculate days since start
      const daysSinceStart = Math.floor((Date.now() - new Date(user.startDate).getTime()) / (1000 * 60 * 60 * 24));
      
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          startDate: user.startDate,
          motivationMessage: user.motivationMessage,
          relapses: user.relapses,
          daysSinceStart 
        } 
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user", error });
    }
  });

  // User profile routes
  app.patch("/api/user", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.session.userId, updates);
      res.json({ user: { id: user.id, email: user.email, motivationMessage: user.motivationMessage } });
    } catch (error) {
      res.status(400).json({ message: "Failed to update user", error });
    }
  });

  app.delete("/api/user", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      await storage.deleteUser(req.session.userId);
      req.session.destroy((err: any) => {
        if (err) {
          return res.status(500).json({ message: "Failed to delete account" });
        }
        res.json({ message: "Account deleted successfully" });
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete account", error });
    }
  });

  // Urge tracking routes
  app.get("/api/urges", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const urgesList = await storage.getUrges(req.session.userId);
      res.json({ urges: urgesList });
    } catch (error) {
      res.status(500).json({ message: "Failed to get urges", error });
    }
  });

  app.get("/api/urges/last30days", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const urgesList = await storage.getUrgesLast30Days(req.session.userId);
      res.json({ urges: urgesList });
    } catch (error) {
      res.status(500).json({ message: "Failed to get urges", error });
    }
  });

  app.post("/api/urges", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const urgeData = insertUrgeSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const urge = await storage.createUrge(urgeData);

      // Notify accountability partners
      const partners = await storage.getAccountabilityPartners(req.session.userId);
      const user = await storage.getUser(req.session.userId);
      
      for (const partner of partners) {
        if (partner.status === 'active') {
          try {
            await emailTransporter.sendMail({
              from: process.env.EMAIL_USER,
              to: partner.email,
              subject: "BetFree Support Needed",
              text: `${user?.email} just logged a gambling urge and could use your support right now. Please reach out to them when you can.`,
              html: `
                <h2>BetFree Support Alert</h2>
                <p><strong>${user?.email}</strong> just logged a gambling urge and could use your support right now.</p>
                <p>Please reach out to them when you can to offer encouragement and help them stay on track with their recovery.</p>
                <p><em>This message was sent because you are listed as an accountability partner in the BetFree app.</em></p>
              `,
            });
          } catch (emailError) {
            console.error('Failed to send email to partner:', partner.email, emailError);
          }
        }
      }

      res.json({ urge });
    } catch (error) {
      res.status(400).json({ message: "Failed to create urge", error });
    }
  });

  // Relapse handling
  app.post("/api/relapse", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      await storage.updateUser(req.session.userId, {
        startDate: new Date(),
        relapses: user.relapses + 1,
      });

      res.json({ message: "Relapse recorded, your counter has been reset" });
    } catch (error) {
      res.status(500).json({ message: "Failed to record relapse", error });
    }
  });

  // Favorites routes
  app.get("/api/favorites", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const favoritesList = await storage.getFavorites(req.session.userId);
      res.json({ favorites: favoritesList });
    } catch (error) {
      res.status(500).json({ message: "Failed to get favorites", error });
    }
  });

  app.post("/api/favorites", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const favoriteData = insertFavoriteSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const favorite = await storage.createFavorite(favoriteData);
      res.json({ favorite });
    } catch (error) {
      res.status(400).json({ message: "Failed to add favorite", error });
    }
  });

  app.delete("/api/favorites/:contentId", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      await storage.deleteFavorite(req.session.userId, req.params.contentId);
      res.json({ message: "Favorite removed" });
    } catch (error) {
      res.status(500).json({ message: "Failed to remove favorite", error });
    }
  });

  // Accountability partners routes
  app.get("/api/accountability-partners", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const partners = await storage.getAccountabilityPartners(req.session.userId);
      res.json({ partners });
    } catch (error) {
      res.status(500).json({ message: "Failed to get partners", error });
    }
  });

  app.post("/api/accountability-partners", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const partnerData = insertAccountabilityPartnerSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const partner = await storage.createAccountabilityPartner(partnerData);

      // Send invitation email
      try {
        await emailTransporter.sendMail({
          from: process.env.EMAIL_USER,
          to: partner.email,
          subject: "You've been invited to be an accountability partner on BetFree",
          text: `You've been invited by a friend to be their accountability partner on BetFree, a gambling recovery app. They'll receive support notifications when they're experiencing urges. Please reply to this email to confirm your participation.`,
          html: `
            <h2>BetFree Accountability Partner Invitation</h2>
            <p>You've been invited by a friend to be their accountability partner on BetFree, a gambling recovery companion app.</p>
            <p>As an accountability partner, you'll receive notifications when they're experiencing gambling urges so you can provide timely support and encouragement.</p>
            <p>Please reply to this email to confirm your participation and learn more about how you can help support their recovery journey.</p>
            <p><em>BetFree helps people overcome gambling addiction through tracking, motivation, and community support.</em></p>
          `,
        });
      } catch (emailError) {
        console.error('Failed to send invitation email:', emailError);
      }

      res.json({ partner });
    } catch (error) {
      res.status(400).json({ message: "Failed to add accountability partner", error });
    }
  });

  app.delete("/api/accountability-partners/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      await storage.deleteAccountabilityPartner(req.params.id);
      res.json({ message: "Accountability partner removed" });
    } catch (error) {
      res.status(500).json({ message: "Failed to remove partner", error });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
