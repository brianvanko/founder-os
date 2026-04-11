import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createUser, getUserProfile, updateUserProfile } from '@/lib/auth-utils';
import { hash } from 'bcryptjs';
import { db } from '@/lib/db';

vi.mock('bcryptjs');
vi.mock('@/lib/db', () => ({
  db: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    document: {
      createMany: vi.fn(),
    },
  },
}));

describe('auth-utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  describe('createUser', () => {
    it('should create a new user with email, password, and name', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        passwordHash: 'hashed-password',
        name: 'Test User',
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(null);
      vi.mocked(hash).mockResolvedValue('hashed-password');
      vi.mocked(db.user.create).mockResolvedValue(mockUser);
      vi.mocked(db.document.createMany).mockResolvedValue({ count: 3 });

      const result = await createUser('test@example.com', 'password123', 'Test User');

      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(hash).toHaveBeenCalledWith('password123', 12);
      expect(db.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          passwordHash: 'hashed-password',
          name: 'Test User',
        },
      });
      expect(db.document.createMany).toHaveBeenCalledWith({
        data: expect.arrayContaining([
          expect.objectContaining({
            userId: 'user-123',
            type: 'PRINCIPLES',
            content: expect.stringContaining('# Operating Principles'),
          }),
          expect.objectContaining({
            userId: 'user-123',
            type: 'NORTH_STAR',
            content: expect.stringContaining('# North Star'),
          }),
          expect.objectContaining({
            userId: 'user-123',
            type: 'MEMORY',
            content: expect.stringContaining('# Memory: Patterns I\'ve Learned About Myself'),
          }),
        ]),
      });
      expect(result).toEqual(mockUser);
    });

    it('should create a new user without name', async () => {
      const mockUser = {
        id: 'user-456',
        email: 'test2@example.com',
        passwordHash: 'hashed-password-2',
        name: undefined,
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(null);
      vi.mocked(hash).mockResolvedValue('hashed-password-2');
      vi.mocked(db.user.create).mockResolvedValue(mockUser);
      vi.mocked(db.document.createMany).mockResolvedValue({ count: 3 });

      const result = await createUser('test2@example.com', 'password456');

      expect(db.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test2@example.com',
          passwordHash: 'hashed-password-2',
          name: undefined,
        },
      });
      expect(result).toEqual(mockUser);
    });

    it('should throw error if user already exists', async () => {
      const existingUser = {
        id: 'existing-user',
        email: 'existing@example.com',
        passwordHash: 'some-hash',
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(existingUser);

      await expect(
        createUser('existing@example.com', 'password123', 'Existing User')
      ).rejects.toThrow('User already exists');

      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'existing@example.com' },
      });
      expect(hash).not.toHaveBeenCalled();
      expect(db.user.create).not.toHaveBeenCalled();
    });

    it('should log password hash creation', async () => {
      const mockUser = {
        id: 'user-789',
        email: 'log@example.com',
        passwordHash: 'hashed-password-log',
        name: 'Log User',
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(null);
      vi.mocked(hash).mockResolvedValue('hashed-password-log');
      vi.mocked(db.user.create).mockResolvedValue(mockUser);
      vi.mocked(db.document.createMany).mockResolvedValue({ count: 3 });

      await createUser('log@example.com', 'password789', 'Log User');

      expect(console.log).toHaveBeenCalledWith(
        'Created password hash for:',
        'log@example.com',
        'Hash length:',
        'hashed-password-log'.length
      );
    });

    it('should log user creation success', async () => {
      const mockUser = {
        id: 'user-999',
        email: 'success@example.com',
        passwordHash: 'hashed-password-success',
        name: 'Success User',
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(null);
      vi.mocked(hash).mockResolvedValue('hashed-password-success');
      vi.mocked(db.user.create).mockResolvedValue(mockUser);
      vi.mocked(db.document.createMany).mockResolvedValue({ count: 3 });

      await createUser('success@example.com', 'password999', 'Success User');

      expect(console.log).toHaveBeenCalledWith('User created successfully:', 'success@example.com');
    });

    it('should initialize documents with correct date format', async () => {
      const mockUser = {
        id: 'user-date',
        email: 'date@example.com',
        passwordHash: 'hashed-password-date',
        name: 'Date User',
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(null);
      vi.mocked(hash).mockResolvedValue('hashed-password-date');
      vi.mocked(db.user.create).mockResolvedValue(mockUser);
      vi.mocked(db.document.createMany).mockResolvedValue({ count: 3 });

      await createUser('date@example.com', 'passwordDate', 'Date User');

      const createManyCall = vi.mocked(db.document.createMany).mock.calls[0][0];
      const northStarDoc = createManyCall.data.find((doc: any) => doc.type === 'NORTH_STAR');
      
      expect(northStarDoc.content).toMatch(/\*Last updated: \d{4}-\d{2}-\d{2}\*/);
    });

    it('should handle empty password', async () => {
      const mockUser = {
        id: 'user-empty',
        email: 'empty@example.com',
        passwordHash: 'hashed-empty',
        name: 'Empty User',
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(null);
      vi.mocked(hash).mockResolvedValue('hashed-empty');
      vi.mocked(db.user.create).mockResolvedValue(mockUser);
      vi.mocked(db.document.createMany).mockResolvedValue({ count: 3 });

      const result = await createUser('empty@example.com', '');

      expect(hash).toHaveBeenCalledWith('', 12);
      expect(result).toEqual(mockUser);
    });

    it('should propagate database errors during user creation', async () => {
      vi.mocked(db.user.findUnique).mockResolvedValue(null);
      vi.mocked(hash).mockResolvedValue('hashed-password');
      vi.mocked(db.user.create).mockRejectedValue(new Error('Database connection failed'));

      await expect(
        createUser('error@example.com', 'password123')
      ).rejects.toThrow('Database connection failed');
    });

    it('should propagate database errors during document initialization', async () => {
      const mockUser = {
        id: 'user-doc-error',
        email: 'docerror@example.com',
        passwordHash: 'hashed-password',
        name: 'Doc Error User',
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(null);
      vi.mocked(hash).mockResolvedValue('hashed-password');
      vi.mocked(db.user.create).mockResolvedValue(mockUser);
      vi.mocked(db.document.createMany).mockRejectedValue(new Error('Document creation failed'));

      await expect(
        createUser('docerror@example.com', 'password123')
      ).rejects.toThrow('Document creation failed');
    });
  });

  describe('getUserProfile', () => {
    it('should return user profile with selected fields', async () => {
      const mockProfile = {
        id: 'user-123',
        email: 'profile@example.com',
        name: 'Profile User',
        company: 'Test Company',
        role: 'Engineer',
        stageOfLife: 'Early Career',
        priorities: 'Learning and Growth',
        createdAt: new Date('2024-01-01'),
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(mockProfile);

      const result = await getUserProfile('user-123');

      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        select: {
          id: true,
          email: true,
          name: true,
          company: true,
          role: true,
          stageOfLife: true,
          priorities: true,
          createdAt: true,
        },
      });
      expect(result).toEqual(mockProfile);
    });

    it('should return null if user does not exist', async () => {
      vi.mocked(db.user.findUnique).mockResolvedValue(null);

      const result = await getUserProfile('non-existent-user');

      expect(result).toBeNull();
      expect(db.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'non-existent-user' },
        select: expect.any(Object),
      });
    });

    it('should handle user profile with null optional fields', async () => {
      const mockProfile = {
        id: 'user-456',
        email: 'minimal@example.com',
        name: null,
        company: null,
        role: null,
        stageOfLife: null,
        priorities: null,
        createdAt: new Date('2024-02-01'),
      };

      vi.mocked(db.user.findUnique).mockResolvedValue(mockProfile);

      const result = await getUserProfile('user-456');

      expect(result).toEqual(mockProfile);
    });

    it('should propagate database errors', async () => {
      vi.mocked(db.user.findUnique).mockRejectedValue(new Error('Database query failed'));

      await expect(getUserProfile('user-error')).rejects.toThrow('Database query failed');
    });
  });

  describe('updateUserProfile', () => {
    it('should update all profile fields', async () => {
      const updateData = {
        name: 'Updated Name',
        company: 'New Company',
        role: 'Senior Engineer',
        stageOfLife: 'Mid Career',
        priorities: 'Leadership',
      };

      const mockUpdatedUser = {
        id: 'user-123',
        email: 'update@example.com',
        ...updateData,
      };

      vi.mocked(db.user.update).mockResolvedValue(mockUpdatedUser);

      const result = await updateUserProfile('user-123', updateData);

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: updateData,
      });
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should update only name field', async () => {
      const updateData = { name: 'Only Name' };
      const mockUpdatedUser = {
        id: 'user-456',
        email: 'partial@example.com',
        name: 'Only Name',
      };

      vi.mocked(db.user.update).mockResolvedValue(mockUpdatedUser);

      const result = await updateUserProfile('user-456', updateData);

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-456' },
        data: { name: 'Only Name' },
      });
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should update only company field', async () => {
      const updateData = { company: 'Only Company' };
      const mockUpdatedUser = {
        id: 'user-789',
        email: 'company@example.com',
        company: 'Only Company',
      };

      vi.mocked(db.user.update).mockResolvedValue(mockUpdatedUser);

      const result = await updateUserProfile('user-789', updateData);

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-789' },
        data: { company: 'Only Company' },
      });
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should handle empty update data object', async () => {
      const updateData = {};
      const mockUpdatedUser = {
        id: 'user-empty',
        email: 'empty@example.com',
      };

      vi.mocked(db.user.update).mockResolvedValue(mockUpdatedUser);

      const result = await updateUserProfile('user-empty', updateData);

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-empty' },
        data: {},
      });
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should handle partial updates with multiple fields', async () => {
      const updateData = {
        role: 'Tech Lead',
        priorities: 'Team Building',
      };
      const mockUpdatedUser = {
        id: 'user-partial',
        email: 'partial@example.com',
        role: 'Tech Lead',
        priorities: 'Team Building',
      };

      vi.mocked(db.user.update).mockResolvedValue(mockUpdatedUser);

      const result = await updateUserProfile('user-partial', updateData);

      expect(db.user.update).toHaveBeenCalledWith({
        where: { id: 'user-partial' },
        data: updateData,
      });
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should propagate database errors', async () => {
      vi.mocked(db.user.update).mockRejectedValue(new Error('Update failed'));

      await expect(
        updateUserProfile('user-error', { name: 'Error Name' })
      ).rejects.toThrow('Update failed');
    });

    it('should handle user not found error', async () => {
      vi.mocked(db.user.update).mockRejectedValue(new Error('Record not found'));

      await expect(
        updateUserProfile('non-existent', { name: 'Test' })
      ).rejects.toThrow('Record not found');
    });
  });
});
