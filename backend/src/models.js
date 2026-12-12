import mongoose from 'mongoose';

export const ACCOUNT_ROLES = [
  'student',
  'teacher',
  'researcher',
  'educationalist',
  'admin',
  'super_admin',
  'editor',
];

export const PUBLIC_REGISTRATION_ROLES = [
  'student',
  'teacher',
  'researcher',
  'educationalist',
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ACCOUNT_ROLES, default: 'student', index: true },
    active: { type: Boolean, default: true, index: true },
    emailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, select: false },
    profileVerified: { type: Boolean, default: false },
    institution: { type: String, trim: true, maxlength: 200, default: '' },
    district: { type: String, trim: true, maxlength: 120, default: '' },
    bio: { type: String, trim: true, maxlength: 1000, default: '' },
    qualifications: { type: String, trim: true, maxlength: 500, default: '' },
    researchAreas: [{ type: String, trim: true, maxlength: 80 }],
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 240 },
    magazine: { type: String, trim: true, maxlength: 120, default: 'TNSF E-Journal' },
    volume: { type: Number, required: true, min: 1 },
    issueNumber: { type: Number, required: true, min: 1 },
    year: { type: Number, required: true, min: 1900, max: 2200 },
    publishedAt: Date,
    coverImageUrl: String,
    pdfUrl: String,
    description: { type: String, maxlength: 3000 },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  },
  { timestamps: true }
);
issueSchema.index({ volume: 1, issueNumber: 1, year: 1 }, { unique: true });

const articleSchema = new mongoose.Schema(
  {
    memberPublication: { type: Boolean, default: false },
    submissionKey: { type: String, unique: true, sparse: true, select: false },
    title: { type: String, required: true, trim: true, maxlength: 300 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    category: { type: String, trim: true, maxlength: 100, default: 'Science' },
    abstract: { type: String, required: true, maxlength: 10000 },
    authors: [{ name: { type: String, required: true }, affiliation: String, email: String }],
    keywords: [{ type: String, trim: true, maxlength: 80 }],
    issue: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', default: null },
    publishedAt: Date,
    pdfUrl: String,
    doi: String,
    license: String,
    references: [{ type: String, maxlength: 1000 }],
    fullText: { type: String, select: false, maxlength: 1000000 },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);
articleSchema.index({ title: 'text', abstract: 'text', keywords: 'text' });

const commentSchema = new mongoose.Schema(
  {
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
    authorRole: { type: String, trim: true, maxlength: 60, default: 'member' },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const reportSchema = new mongoose.Schema(
  {
    reportedByName: { type: String, trim: true, maxlength: 120, default: 'Community Member' },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: ['open', 'resolved', 'dismissed'], default: 'open' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const communityPostSchema = new mongoose.Schema(
  {
    submissionKey: { type: String, unique: true, sparse: true, select: false },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    body: { type: String, required: true, trim: true, maxlength: 8000 },
    topic: { type: String, trim: true, maxlength: 80, default: 'General Science' },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
    authorRole: { type: String, trim: true, maxlength: 60, default: 'student' },
    authorVerified: { type: Boolean, default: false },
    moderationStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    likes: [{ type: String }],
    sharesCount: { type: Number, default: 0, min: 0 },
    comments: [commentSchema],
    reports: [reportSchema],
  },
  { timestamps: true }
);

const scienceItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    summary: { type: String, required: true, trim: true, maxlength: 3000 },
    category: {
      type: String,
      enum: ['Space & Astronomy', 'AI & Technology', 'Physics', 'Chemistry', 'Biology', 'Environment', 'Experiments', 'Research'],
      default: 'Research',
      index: true,
    },
    publisher: { type: String, required: true, trim: true, maxlength: 180 },
    sourceUrl: { type: String, required: true, trim: true, maxlength: 500 },
    publishedAt: { type: Date, default: Date.now, index: true },
    trending: { type: Boolean, default: false },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const opportunitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 260 },
    organization: { type: String, required: true, trim: true, maxlength: 200 },
    type: {
      type: String,
      enum: ['Government Job', 'Research Vacancy', 'Private Science Job', 'Internship', 'Fellowship', 'Scholarship', 'Government Exam'],
      default: 'Government Exam',
      index: true,
    },
    eligibility: { type: String, required: true, trim: true, maxlength: 1000 },
    deadline: { type: Date, required: true, index: true },
    location: { type: String, trim: true, maxlength: 160, default: 'India' },
    applyUrl: { type: String, required: true, trim: true, maxlength: 500 },
    summary: { type: String, trim: true, maxlength: 2000, default: '' },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const journalEntrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 240 },
    publisher: { type: String, required: true, trim: true, maxlength: 200 },
    scope: { type: String, enum: ['Indian', 'International', 'Open-Access', 'Research Report', 'Educational Resource'], default: 'Open-Access' },
    discipline: { type: String, trim: true, maxlength: 120, default: 'Multidisciplinary Science' },
    issn: { type: String, trim: true, maxlength: 50, default: '' },
    accessType: { type: String, trim: true, maxlength: 100, default: 'Open Access' },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    description: { type: String, trim: true, maxlength: 1500, default: '' },
  },
  { timestamps: true }
);

const liveSessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 240 },
    speaker: { type: String, required: true, trim: true, maxlength: 160 },
    sessionType: { type: String, enum: ['Live Webinar', 'Science Seminar', 'Online Class', 'Recorded Session'], default: 'Live Webinar' },
    scheduledAt: { type: Date, required: true },
    streamUrl: { type: String, trim: true, maxlength: 500, default: '' },
    recordingUrl: { type: String, trim: true, maxlength: 500, default: '' },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    registeredAttendees: [{ name: String, email: String, role: String, registeredAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

const shortVideoSchema = new mongoose.Schema(
  {
    submissionKey: { type: String, unique: true, sparse: true, select: false },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    category: { type: String, trim: true, maxlength: 100, default: 'Physics' },
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    creatorName: { type: String, required: true, trim: true, maxlength: 120 },
    creatorRole: { type: String, trim: true, maxlength: 60, default: 'educator' },
    videoUrl: { type: String, required: true, trim: true, maxlength: 500 },
    storageMode: { type: String, enum: ['external_url', 'uploaded_file'], default: 'external_url' },
    moderationStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved', index: true },
    likesCount: { type: Number, default: 0, min: 0 },
    sharesCount: { type: Number, default: 0, min: 0 },
    comments: [commentSchema],
    reports: [reportSchema],
    contestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest', default: null },
    votesCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

const contestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 220 },
    category: { type: String, trim: true, maxlength: 100, default: 'Science Experiments' },
    rules: { type: String, required: true, trim: true, maxlength: 4000 },
    deadline: { type: Date, required: true },
    status: { type: String, enum: ['open', 'judging', 'completed'], default: 'open' },
    winnerSubmissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShortVideo', default: null },
    voterFingerprints: [{ type: String }],
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 1500 },
    audienceRole: { type: String, default: 'all' },
    category: { type: String, default: 'announcement' },
    linkUrl: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    actorEmail: { type: String, default: 'system' },
    actorRole: { type: String, default: 'system' },
    action: { type: String, required: true, maxlength: 160 },
    targetType: { type: String, required: true, maxlength: 80 },
    targetId: { type: String, default: '' },
    details: { type: String, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
export const Issue = mongoose.model('Issue', issueSchema);
export const Article = mongoose.model('Article', articleSchema);
export const CommunityPost = mongoose.model('CommunityPost', communityPostSchema);
export const ScienceItem = mongoose.model('ScienceItem', scienceItemSchema);
export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
export const JournalEntry = mongoose.model('JournalEntry', journalEntrySchema);
export const LiveSession = mongoose.model('LiveSession', liveSessionSchema);
export const ShortVideo = mongoose.model('ShortVideo', shortVideoSchema);
export const Contest = mongoose.model('Contest', contestSchema);
export const NotificationItem = mongoose.model('NotificationItem', notificationSchema);
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export const RevokedSession = mongoose.model('RevokedSession', new mongoose.Schema({
  _id: String,
  expiresAt: { type: Date, required: true, expires: 0 },
}));
