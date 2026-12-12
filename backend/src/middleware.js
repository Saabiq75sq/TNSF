import { createHash } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { AuditLog, RevokedSession, User } from './models.js';

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Authentication required' });
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'], issuer: 'tnsf-science-platform-api', audience: 'tnsf-platform' });
    req.sessionDigest = createHash('sha256').update(token).digest('hex');
    req.sessionExpiresAt = new Date(payload.exp * 1000);
    if (await RevokedSession.exists({ _id: req.sessionDigest })) {
      return res.status(401).json({ error: 'Session ended' });
    }
    const user = await User.findById(payload.sub).select(
      '_id name email role active emailVerified profileVerified institution district'
    );
    if (!user || !user.active) {
      return res.status(401).json({ error: 'Account unavailable or suspended' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (req.user.role === 'super_admin') return next();
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions for this action' });
  }
  next();
};

export async function recordAudit(req, action, targetType, targetId = '', details = '') {
  try {
    await AuditLog.create({
      actorId: req?.user?._id || null,
      actorEmail: req?.user?.email || 'anonymous',
      actorRole: req?.user?.role || 'guest',
      action,
      targetType,
      targetId: String(targetId || ''),
      details: String(details || '').slice(0, 1000),
    });
  } catch (err) {
    console.warn('[audit] Failed to persist audit log:', err.message);
  }
}
