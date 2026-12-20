import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const [, , rawEmail, rawPassword, rawName, rawRole] = process.argv;

if (!rawEmail || !rawPassword) {
  console.log('Usage: npm run create-admin -- <email> <password> [name] [role]');
  console.log('Example: npm run create-admin -- newadmin@amarvardan.com MyPass@2026 "Chief Admin" super_admin');
  process.exit(1);
}

const email = rawEmail.toLowerCase().trim();
const password = rawPassword;
const name = (rawName || 'Admin User').trim();
const role = rawRole === 'admin' ? 'admin' : 'super_admin';

if (password.length < 8) {
  console.error('Error: Password must be at least 8 characters long.');
  process.exit(1);
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Error: MONGODB_URI is not set in .env');
  process.exit(1);
}

await mongoose.connect(uri);
const users = mongoose.connection.db.collection('users');
const passwordHash = await bcrypt.hash(password, 12);
const existing = await users.findOne({ email });

if (existing) {
  await users.updateOne(
    { _id: existing._id },
    {
      $set: {
        name,
        role,
        passwordHash,
        isActive: true,
        approvalStatus: 'approved',
        failedLoginAttempts: 0,
      },
      $unset: { lockUntil: '' },
    }
  );
  console.log(`Updated existing ${role} account: ${email}`);
} else {
  const slugBase =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'admin';
  const slug = `${slugBase}-${Date.now().toString(36)}`;
  await users.insertOne({
    name,
    slug,
    email,
    passwordHash,
    role,
    bio: '',
    avatar: '',
    socialLinks: { x: '', linkedin: '', instagram: '' },
    isActive: true,
    approvalStatus: 'approved',
    city: '',
    customPermissions: [],
    twoFactorEnabled: false,
    failedLoginAttempts: 0,
    sessions: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  console.log(`Created new ${role} account: ${email}`);
}

await mongoose.disconnect();
process.exit(0);
