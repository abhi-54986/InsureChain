import {
  type User,
  type InsertUser,
  type Policy,
  type InsertPolicy,
  type Claim,
  type InsertClaim,
  type Document,
  type InsertDocument,
  type Transaction,
  type InsertTransaction,
  type AuditLog,
  type InsertAuditLog,
  type ClaimWithDetails,
  type TransactionWithDetails,
} from "../shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Policies
  getPolicy(id: string): Promise<Policy | undefined>;
  getPoliciesByUserId(userId: string): Promise<Policy[]>;
  createPolicy(policy: InsertPolicy): Promise<Policy>;

  // Claims
  getClaim(id: string): Promise<Claim | undefined>;
  getClaimWithDetails(id: string): Promise<ClaimWithDetails | undefined>;
  getClaimsByUserId(userId: string): Promise<ClaimWithDetails[]>;
  getPendingClaims(): Promise<ClaimWithDetails[]>;
  getAllClaims(): Promise<ClaimWithDetails[]>;
  createClaim(claim: InsertClaim): Promise<Claim>;
  updateClaim(id: string, updates: Partial<Claim>): Promise<Claim | undefined>;

  // Documents
  getDocumentsByClaimId(claimId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;

  // Transactions
  getTransactions(): Promise<TransactionWithDetails[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Audit Logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private policies: Map<string, Policy>;
  private claims: Map<string, Claim>;
  private documents: Map<string, Document>;
  private transactions: Map<string, Transaction>;
  private auditLogs: Map<string, AuditLog>;

  constructor() {
    this.users = new Map();
    this.policies = new Map();
    this.claims = new Map();
    this.documents = new Map();
    this.transactions = new Map();
    this.auditLogs = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed demo users
    const demoUsers = [
      {
        id: randomUUID(),
        email: "admin@example.com",
        password: "$2b$10$xyz", // Hashed "admin123"
        fullName: "Admin User",
        role: "admin",
        phoneNumber: "+1 (555) 000-0001",
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        email: "agent@example.com",
        password: "$2b$10$xyz", // Hashed "agent123"
        fullName: "Agent Smith",
        role: "agent",
        phoneNumber: "+1 (555) 000-0002",
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        email: "user@example.com",
        password: "$2b$10$xyz", // Hashed "user123"
        fullName: "John Doe",
        role: "policyholder",
        phoneNumber: "+1 (555) 000-0003",
        createdAt: new Date(),
      },
    ];

    demoUsers.forEach(user => this.users.set(user.id, user as User));

    // Seed demo policies for policyholder
    const policyholderUser = Array.from(this.users.values()).find(u => u.role === "policyholder");
    if (policyholderUser) {
      const demoPolicy: Policy = {
        id: randomUUID(),
        userId: policyholderUser.id,
        policyNumber: "POL-2024-001",
        policyType: "Auto Insurance",
        coverageAmount: "50000.00",
        startDate: new Date("2024-01-01"),
        endDate: new Date("2025-01-01"),
        status: "active",
        createdAt: new Date(),
      };
      this.policies.set(demoPolicy.id, demoPolicy);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getPolicy(id: string): Promise<Policy | undefined> {
    return this.policies.get(id);
  }

  async getPoliciesByUserId(userId: string): Promise<Policy[]> {
    return Array.from(this.policies.values()).filter(
      (policy) => policy.userId === userId
    );
  }

  async createPolicy(insertPolicy: InsertPolicy): Promise<Policy> {
    const id = randomUUID();
    const policy: Policy = {
      ...insertPolicy,
      id,
      createdAt: new Date(),
    };
    this.policies.set(id, policy);
    return policy;
  }

  async getClaim(id: string): Promise<Claim | undefined> {
    return this.claims.get(id);
  }

  async getClaimWithDetails(id: string): Promise<ClaimWithDetails | undefined> {
    const claim = this.claims.get(id);
    if (!claim) return undefined;

    const user = this.users.get(claim.userId);
    const policy = this.policies.get(claim.policyId);
    const agent = claim.agentId ? this.users.get(claim.agentId) : null;
    const documents = await this.getDocumentsByClaimId(id);

    if (!user || !policy) return undefined;

    return {
      ...claim,
      user: { id: user.id, fullName: user.fullName, email: user.email },
      policy: { id: policy.id, policyNumber: policy.policyNumber, policyType: policy.policyType },
      agent: agent ? { id: agent.id, fullName: agent.fullName } : null,
      documents,
    };
  }

  async getClaimsByUserId(userId: string): Promise<ClaimWithDetails[]> {
    const userClaims = Array.from(this.claims.values()).filter(
      (claim) => claim.userId === userId
    );

    const claimsWithDetails = await Promise.all(
      userClaims.map((claim) => this.getClaimWithDetails(claim.id))
    );

    return claimsWithDetails.filter((c): c is ClaimWithDetails => c !== undefined);
  }

  async getPendingClaims(): Promise<ClaimWithDetails[]> {
    const pendingClaims = Array.from(this.claims.values()).filter(
      (claim) => claim.status === "pending" || claim.status === "under_review" || claim.status === "info_requested"
    );

    const claimsWithDetails = await Promise.all(
      pendingClaims.map((claim) => this.getClaimWithDetails(claim.id))
    );

    return claimsWithDetails.filter((c): c is ClaimWithDetails => c !== undefined);
  }

  async getAllClaims(): Promise<ClaimWithDetails[]> {
    const allClaims = Array.from(this.claims.values());

    const claimsWithDetails = await Promise.all(
      allClaims.map((claim) => this.getClaimWithDetails(claim.id))
    );

    return claimsWithDetails.filter((c): c is ClaimWithDetails => c !== undefined);
  }

  async createClaim(insertClaim: InsertClaim): Promise<Claim> {
    const id = randomUUID();
    const claimNumber = `CLM-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const claim: Claim = {
      ...insertClaim,
      id,
      claimNumber,
      status: "pending",
      agentId: null,
      agentNotes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.claims.set(id, claim);
    return claim;
  }

  async updateClaim(id: string, updates: Partial<Claim>): Promise<Claim | undefined> {
    const claim = this.claims.get(id);
    if (!claim) return undefined;

    const updatedClaim = {
      ...claim,
      ...updates,
      updatedAt: new Date(),
    };
    this.claims.set(id, updatedClaim);
    return updatedClaim;
  }

  async getDocumentsByClaimId(claimId: string): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(
      (doc) => doc.claimId === claimId
    );
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      uploadedAt: new Date(),
    };
    this.documents.set(id, document);
    return document;
  }

  async getTransactions(): Promise<TransactionWithDetails[]> {
    const allTransactions = Array.from(this.transactions.values());

    const transactionsWithDetails = allTransactions.map((tx) => {
      const claim = this.claims.get(tx.claimId);
      const performer = this.users.get(tx.performedBy);

      if (!claim || !performer) return null;

      return {
        ...tx,
        claim: { id: claim.id, claimNumber: claim.claimNumber },
        performer: { id: performer.id, fullName: performer.fullName },
      };
    });

    return transactionsWithDetails.filter((t): t is TransactionWithDetails => t !== null);
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      timestamp: new Date(),
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const log: AuditLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
    };
    this.auditLogs.set(id, log);
    return log;
  }
}

export const storage = new MemStorage();
