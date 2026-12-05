import bcrypt from 'bcryptjs';
import { AppError } from '../utils/AppError.js';
import { signAuthToken } from '../middleware/auth.js';
import {
  createAuditLog,
  createUser,
  findUserByEmail,
  listNotificationsForUser,
  markNotificationRead,
  updateUserById,
} from '../services/store/dataStore.js';

export async function register(req, res) {
  const { name, email, password, preferredLanguage, phone } = req.validatedBody;

  const existing = await findUserByEmail(email);
  if (existing) {
    throw new AppError(
      'An account with this email already exists.',
      409,
      'EMAIL_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Public registration ALWAYS enforces role: 'citizen'
  const user = await createUser({
    name,
    email,
    passwordHash,
    role: 'citizen',
    preferredLanguage: preferredLanguage || 'en',
    phone: phone || '',
  });

  await createAuditLog({
    actorId: user._id,
    actorName: user.name,
    actorRole: user.role,
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user._id,
    metadata: { email: user.email, role: 'citizen' },
  });

  const token = signAuthToken(user);
  res.status(201).json({
    success: true,
    data: {
      token,
      user,
    },
  });
}

export async function login(req, res) {
  const { email, password } = req.validatedBody;

  const userWithPass = await findUserByEmail(email, true);
  if (!userWithPass) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  if (userWithPass.isActive === false) {
    throw new AppError('Account is deactivated.', 403, 'ACCOUNT_DISABLED');
  }

  const matches = await bcrypt.compare(password, userWithPass.passwordHash);
  if (!matches) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const { passwordHash, ...safeUser } = userWithPass;
  const token = signAuthToken(safeUser);

  await createAuditLog({
    actorId: safeUser._id,
    actorName: safeUser.name,
    actorRole: safeUser.role,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: safeUser._id,
    metadata: { role: safeUser.role },
  });

  res.json({
    success: true,
    data: {
      token,
      user: safeUser,
    },
  });
}

export async function logout(req, res) {
  if (req.user) {
    await createAuditLog({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'USER_LOGOUT',
      entityType: 'User',
      entityId: req.user._id,
    });
  }
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export async function getMe(req, res) {
  const notifications = await listNotificationsForUser(req.user._id);
  res.json({
    success: true,
    data: {
      user: req.user,
      notifications,
    },
  });
}

export async function updateMe(req, res) {
  const updates = {};
  if (req.validatedBody.name) updates.name = req.validatedBody.name;
  if (req.validatedBody.preferredLanguage) {
    updates.preferredLanguage = req.validatedBody.preferredLanguage;
  }
  if (req.validatedBody.phone !== undefined) {
    updates.phone = req.validatedBody.phone;
  }
  if (req.validatedBody.area !== undefined) {
    updates.area = req.validatedBody.area;
  }

  const updated = await updateUserById(req.user._id, updates);
  res.json({
    success: true,
    data: { user: updated },
  });
}

export async function getNotifications(req, res) {
  const notifications = await listNotificationsForUser(req.user._id);
  res.json({
    success: true,
    data: { notifications },
  });
}

export async function readNotification(req, res) {
  const updated = await markNotificationRead(req.params.id, req.user._id);
  if (!updated) {
    throw new AppError('Notification not found.', 404, 'NOT_FOUND');
  }
  res.json({
    success: true,
    data: { notification: updated },
  });
}
