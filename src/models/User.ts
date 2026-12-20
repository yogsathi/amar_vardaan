import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { UserRole } from '@/lib/rbac';

export interface IUserSession {
  sessionId: string;
  userAgent: string;
  ipAddress: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface IUser extends Document {
  name: string;
  slug: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  bio: string;
  avatar: string;
  socialLinks: {
    x?: string;
    linkedin?: string;
    instagram?: string;
  };
  isActive: boolean;
  approvalStatus: 'approved' | 'pending' | 'rejected';
  city: string;
  customPermissions?: string[];
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  failedLoginAttempts: number;
  lockUntil?: Date;
  lastLoginAt?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  sessions: IUserSession[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['super_admin', 'admin', 'editor', 'author', 'reporter'],
      default: 'author',
      index: true,
    },
    bio: { type: String, default: '', maxlength: 1000 },
    avatar: { type: String, default: '' },
    socialLinks: {
      x: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      instagram: { type: String, default: '' },
    },
    isActive: { type: Boolean, default: true, index: true },
    approvalStatus: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'approved',
      index: true,
    },
    city: { type: String, default: '', maxlength: 120 },
    customPermissions: { type: [String], default: [] },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    lastLoginAt: { type: Date },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    sessions: [
      {
        sessionId: { type: String, required: true },
        userAgent: { type: String, default: '' },
        ipAddress: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
        expiresAt: { type: Date, required: true },
      },
    ],
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
