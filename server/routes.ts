import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { hashPassword, comparePassword, generateToken, authenticateToken, authorizeRoles, type AuthRequest } from "./auth";
import { blockchainService } from "./blockchain";
import { insertUserSchema, insertClaimSchema } from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads/",
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      // Public registration schema - no role required
      const publicRegisterSchema = insertUserSchema.omit({ role: true });
      const validatedData = publicRegisterSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      // Security: Force policyholder role for public registration
      // Only admins can create agent/admin accounts via separate endpoint
      const userData = {
        ...validatedData,
        role: "policyholder" as const,
      };

      // Hash password
      const hashedPassword = await hashPassword(userData.password);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Generate token
      const token = generateToken(user);

      // Create audit log
      await storage.createAuditLog({
        userId: user.id,
        action: "REGISTER",
        entityType: "user",
        entityId: user.id,
        details: "User registered",
        ipAddress: req.ip,
      });

      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
      }

      // Find user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Generate token
      const token = generateToken(user);

      // Create audit log
      await storage.createAuditLog({
        userId: user.id,
        action: "LOGIN",
        entityType: "user",
        entityId: user.id,
        details: "User logged in",
        ipAddress: req.ip,
      });

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Login failed" });
    }
  });

  // User Routes
  app.get("/api/users", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin-only endpoint to create privileged users (agent/admin)
  app.post("/api/users", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      // Hash password
      const hashedPassword = await hashPassword(validatedData.password);
      
      // Create user with specified role (admin can set any role)
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Create audit log
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "CREATE_USER",
        entityType: "user",
        entityId: user.id,
        details: `Admin created ${validatedData.role} user`,
        ipAddress: req.ip,
      });

      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "User creation failed" });
    }
  });

  // Policy Routes
  app.get("/api/policies/my-policies", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const policies = await storage.getPoliciesByUserId(req.user!.id);
      res.json(policies);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/policies", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
      const policy = await storage.createPolicy(req.body);
      res.json(policy);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Claim Routes
  app.get("/api/claims/my-claims", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const claims = await storage.getClaimsByUserId(req.user!.id);
      res.json(claims);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/claims/pending", authenticateToken, authorizeRoles("agent", "admin"), async (req, res) => {
    try {
      const claims = await storage.getPendingClaims();
      res.json(claims);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/claims/all", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
      const claims = await storage.getAllClaims();
      res.json(claims);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/claims/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const claim = await storage.getClaimWithDetails(req.params.id);
      
      if (!claim) {
        return res.status(404).json({ message: "Claim not found" });
      }

      // Check authorization
      if (req.user!.role === "policyholder" && claim.userId !== req.user!.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(claim);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/claims", authenticateToken, upload.array("files"), async (req: AuthRequest, res) => {
    try {
      const claimData = JSON.parse(req.body.data);
      const validatedData = insertClaimSchema.parse({
        ...claimData,
        userId: req.user!.id,
      });

      // Create claim
      const claim = await storage.createClaim(validatedData);

      // Handle file uploads
      const files = req.files as Express.Multer.File[];
      if (files && files.length > 0) {
        for (const file of files) {
          await storage.createDocument({
            claimId: claim.id,
            fileName: file.originalname,
            fileType: file.mimetype,
            fileSize: file.size,
            fileUrl: `/uploads/${file.filename}`,
          });
        }
      }

      // Record on blockchain
      const blockchainTx = await blockchainService.executeSmartContract("create", claim);
      
      // Create blockchain transaction record
      await storage.createTransaction({
        claimId: claim.id,
        transactionHash: blockchainTx.transactionHash,
        claimHash: blockchainTx.claimHash,
        action: "CLAIM_CREATED",
        previousStatus: null,
        newStatus: claim.status,
        performedBy: req.user!.id,
        blockNumber: blockchainTx.blockNumber,
      });

      // Create audit log
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "CREATE_CLAIM",
        entityType: "claim",
        entityId: claim.id,
        details: `Claim ${claim.claimNumber} created`,
        ipAddress: req.ip,
      });

      res.json(claim);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/claims/:id/status", authenticateToken, authorizeRoles("agent", "admin"), async (req: AuthRequest, res) => {
    try {
      const { status, agentNotes } = req.body;
      const claim = await storage.getClaim(req.params.id);

      if (!claim) {
        return res.status(404).json({ message: "Claim not found" });
      }

      const previousStatus = claim.status;

      // Update claim
      const updatedClaim = await storage.updateClaim(req.params.id, {
        status,
        agentId: req.user!.id,
        agentNotes: agentNotes || claim.agentNotes,
      });

      if (!updatedClaim) {
        return res.status(404).json({ message: "Claim not found" });
      }

      // Record on blockchain
      const action = status === "approved" ? "approve" : status === "rejected" ? "reject" : "update";
      const blockchainTx = await blockchainService.executeSmartContract(action, updatedClaim);
      
      // Create blockchain transaction record
      await storage.createTransaction({
        claimId: updatedClaim.id,
        transactionHash: blockchainTx.transactionHash,
        claimHash: blockchainTx.claimHash,
        action: `CLAIM_${status.toUpperCase()}`,
        previousStatus,
        newStatus: status,
        performedBy: req.user!.id,
        blockNumber: blockchainTx.blockNumber,
      });

      // Create audit log
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "UPDATE_CLAIM_STATUS",
        entityType: "claim",
        entityId: updatedClaim.id,
        details: `Claim status changed from ${previousStatus} to ${status}`,
        ipAddress: req.ip,
      });

      res.json(updatedClaim);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Transaction Routes (Blockchain Ledger)
  app.get("/api/transactions", authenticateToken, async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Serve uploaded files
  app.use("/uploads", authenticateToken, express.static("uploads"));

  const httpServer = createServer(app);
  return httpServer;
}
