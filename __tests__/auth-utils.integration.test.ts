import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { createUser, getUserProfile, updateUserProfile } from '@/lib/auth-utils';
import { compare } from 'bcryptjs';

const prisma = new PrismaClient();

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.document.deleteMany({ where: { user: { email: { contains: '@integration-test.com' } } } });
  await prisma.user.deleteMany({ where: { email: { contains: '@integration-test.com' } } });
  await prisma.$disconnect();
});

beforeEach(async () => {
  await prisma.document.deleteMany({ where: { user: { email: { contains: '@integration-test.com' } } } });
  await prisma.user.deleteMany({ where: { email: { contains: '@integration-test.com' } } });
});

describe('createUser integration tests', () => {
  it('should create user with hashed password in real database', async () => {
    const email = 'user1@integration-test.com';
    const password = 'SecurePass123!';
    const name = 'Test User';

    const user = await createUser(email, password, name);

    expect(user.id).toBeDefined();
    expect(user.email).toBe(email);
    expect(user.name).toBe(name);
    expect(user.passwordHash).toBeDefined();
    expect(user.passwordHash).not.toBe(password);

    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    expect(dbUser).not.toBeNull();
    expect(dbUser!.email).toBe(email);
    expect(dbUser!.passwordHash).toBe(user.passwordHash);

    const isValidPassword = await compare(password, dbUser!.passwordHash);
    expect(isValidPassword).toBe(true);
  });

  it('should create user without name', async () => {
    const email = 'user2@integration-test.com';
    const password = 'AnotherPass456';

    const user = await createUser(email, password);

    expect(user.id).toBeDefined();
    expect(user.email).toBe(email);
    expect(user.name).toBeNull();

    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    expect(dbUser).not.toBeNull();
    expect(dbUser!.name).toBeNull();
  });

  it('should initialize three core documents for new user', async () => {
    const email = 'user3@integration-test.com';
    const password = 'TestPass789';

    const user = await createUser(email, password);

    const documents = await prisma.document.findMany({
      where: { userId: user.id },
      orderBy: { type: 'asc' },
    });

    expect(documents).toHaveLength(3);

    const memoryDoc = documents.find(d => d.type === 'MEMORY');
    const northStarDoc = documents.find(d => d.type === 'NORTH_STAR');
    const principlesDoc = documents.find(d => d.type === 'PRINCIPLES');

    expect(memoryDoc).toBeDefined();
    expect(memoryDoc!.content).toContain('Memory: Patterns I\'ve Learned About Myself');
    expect(memoryDoc!.content).toContain('Patterns in My Energy');

    expect(northStarDoc).toBeDefined();
    expect(northStarDoc!.content).toContain('North Star');
    expect(northStarDoc!.content).toContain('What I\'m Optimizing For');
    expect(northStarDoc!.content).toContain('My Non-Negotiables');

    expect(principlesDoc).toBeDefined();
    expect(principlesDoc!.content).toContain('Operating Principles');
    expect(principlesDoc!.content).toContain('Core Principles');
  });

  it('should throw error when creating duplicate user', async () => {
    const email = 'duplicate@integration-test.com';
    const password = 'Password123';

    await createUser(email, password, 'First User');

    await expect(createUser(email, password, 'Second User')).rejects.toThrow('User already exists');

    const users = await prisma.user.findMany({ where: { email } });
    expect(users).toHaveLength(1);
  });

  it('should hash different passwords differently', async () => {
    const user1 = await createUser('user4@integration-test.com', 'Password1');
    const user2 = await createUser('user5@integration-test.com', 'Password2');

    expect(user1.passwordHash).not.toBe(user2.passwordHash);

    const isUser1Valid = await compare('Password1', user1.passwordHash);
    const isUser2Valid = await compare('Password2', user2.passwordHash);

    expect(isUser1Valid).toBe(true);
    expect(isUser2Valid).toBe(true);
  });
});

describe('getUserProfile integration tests', () => {
  it('should retrieve user profile from database', async () => {
    const email = 'profile1@integration-test.com';
    const name = 'Profile User';
    const createdUser = await createUser(email, 'password', name);

    const profile = await getUserProfile(createdUser.id);

    expect(profile).not.toBeNull();
    expect(profile!.id).toBe(createdUser.id);
    expect(profile!.email).toBe(email);
    expect(profile!.name).toBe(name);
    expect(profile!.company).toBeNull();
    expect(profile!.role).toBeNull();
    expect(profile!.stageOfLife).toBeNull();
    expect(profile!.priorities).toBeNull();
    expect(profile!.createdAt).toBeDefined();
  });

  it('should return null for non-existent user', async () => {
    const profile = await getUserProfile('non-existent-id-12345');
    expect(profile).toBeNull();
  });

  it('should not include passwordHash in profile', async () => {
    const createdUser = await createUser('profile2@integration-test.com', 'password');
    const profile = await getUserProfile(createdUser.id);

    expect(profile).not.toBeNull();
    expect(profile).not.toHaveProperty('passwordHash');
  });
});

describe('updateUserProfile integration tests', () => {
  it('should update user profile fields in database', async () => {
    const createdUser = await createUser('update1@integration-test.com', 'password', 'Original Name');

    const updateData = {
      name: 'Updated Name',
      company: 'Test Company',
      role: 'CEO',
      stageOfLife: 'Growth',
      priorities: 'Scale the business',
    };

    const updatedUser = await updateUserProfile(createdUser.id, updateData);

    expect(updatedUser.name).toBe(updateData.name);
    expect(updatedUser.company).toBe(updateData.company);
    expect(updatedUser.role).toBe(updateData.role);
    expect(updatedUser.stageOfLife).toBe(updateData.stageOfLife);
    expect(updatedUser.priorities).toBe(updateData.priorities);

    const dbUser = await prisma.user.findUnique({ where: { id: createdUser.id } });
    expect(dbUser!.name).toBe(updateData.name);
    expect(dbUser!.company).toBe(updateData.company);
    expect(dbUser!.role).toBe(updateData.role);
    expect(dbUser!.stageOfLife).toBe(updateData.stageOfLife);
    expect(dbUser!.priorities).toBe(updateData.priorities);
  });

  it('should update only specified fields', async () => {
    const createdUser = await createUser('update2@integration-test.com', 'password', 'Test User');

    await updateUserProfile(createdUser.id, {
      company: 'New Company',
    });

    const dbUser = await prisma.user.findUnique({ where: { id: createdUser.id } });
    expect(dbUser!.name).toBe('Test User');
    expect(dbUser!.company).toBe('New Company');
    expect(dbUser!.role).toBeNull();
  });

  it('should handle multiple sequential updates', async () => {
    const createdUser = await createUser('update3@integration-test.com', 'password');

    await updateUserProfile(createdUser.id, { company: 'Company A' });
    await updateUserProfile(createdUser.id, { role: 'Manager' });
    await updateUserProfile(createdUser.id, { company: 'Company B' });

    const dbUser = await prisma.user.findUnique({ where: { id: createdUser.id } });
    expect(dbUser!.company).toBe('Company B');
    expect(dbUser!.role).toBe('Manager');
  });

  it('should throw error when updating non-existent user', async () => {
    await expect(
      updateUserProfile('non-existent-id', { name: 'Test' })
    ).rejects.toThrow();
  });
});

describe('end-to-end user workflow', () => {
  it('should create user, retrieve profile, update, and verify changes', async () => {
    const email = 'workflow@integration-test.com';
    const password = 'WorkflowPass123';
    const name = 'Workflow User';

    const createdUser = await createUser(email, password, name);
    expect(createdUser.id).toBeDefined();

    const initialProfile = await getUserProfile(createdUser.id);
    expect(initialProfile!.email).toBe(email);
    expect(initialProfile!.name).toBe(name);
    expect(initialProfile!.company).toBeNull();

    const updateData = {
      company: 'Startup Inc',
      role: 'Founder',
      stageOfLife: 'Early Stage',
      priorities: 'Product-market fit',
    };
    await updateUserProfile(createdUser.id, updateData);

    const updatedProfile = await getUserProfile(createdUser.id);
    expect(updatedProfile!.company).toBe(updateData.company);
    expect(updatedProfile!.role).toBe(updateData.role);
    expect(updatedProfile!.stageOfLife).toBe(updateData.stageOfLife);
    expect(updatedProfile!.priorities).toBe(updateData.priorities);

    const documents = await prisma.document.findMany({
      where: { userId: createdUser.id },
    });
    expect(documents).toHaveLength(3);

    const dbUser = await prisma.user.findUnique({
      where: { id: createdUser.id },
      include: { documents: true },
    });
    expect(dbUser!.documents).toHaveLength(3);
    expect(dbUser!.email).toBe(email);
    expect(dbUser!.company).toBe(updateData.company);
  });
});
