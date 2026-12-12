import mongoose from 'mongoose';
import { config } from '../config.js';
import {
  Article,
  CommunityPost,
  Contest,
  Issue,
  JournalEntry,
  LiveSession,
  NotificationItem,
  Opportunity,
  ScienceItem,
  ShortVideo,
} from '../models.js';

await mongoose.connect(config.mongoUri);

const issue = await Issue.findOneAndUpdate(
  { volume: 1, issueNumber: 1, year: 2026 },
  {
    title: 'Sample TNSF Science & Education Issue (Replace With Verified Issue)',
    magazine: 'Thulir',
    volume: 1,
    issueNumber: 1,
    year: 2026,
    status: 'published',
    publishedAt: new Date(),
    description: 'Sample issue entry for local verification. Replace with verified TNSF issue records before production launch.',
  },
  { upsert: true, new: true, setDefaultsOnInsert: true }
);

await Article.findOneAndUpdate(
  { slug: 'sample-science-communication-in-tamil-nadu' },
  {
    title: 'Sample Note: Grassroots Science Communication & Inquiry',
    slug: 'sample-science-communication-in-tamil-nadu',
    category: 'Science Communication',
    abstract: 'Sample entry demonstrating article reading, keyword indexing, and open-access metadata presentation. Replace with verified TNSF articles before public release.',
    authors: [{ name: 'Sample Contributor', affiliation: 'TNSF Community Archive' }],
    keywords: ['science communication', 'education', 'sample'],
    issue: issue._id,
    status: 'published',
    publishedAt: new Date(),
    license: 'Educational Reference',
    fullText: 'Sample full text for local screening and article detail view testing.',
  },
  { upsert: true, new: true, setDefaultsOnInsert: true }
);

const feedSeed = [
  {
    title: 'ISRO Recent Mission Updates & Press Releases',
    summary: 'Official Indian Space Research Organisation mission updates, launch press releases, and space science announcements.',
    category: 'Space & Astronomy',
    publisher: 'ISRO (Official)',
    sourceUrl: 'https://www.isro.gov.in/Press.html',
    publishedAt: new Date('2026-09-28T00:00:00Z'),
    trending: true,
    isSampleData: true,
  },
  {
    title: 'NASA Science News & Mission Discoveries',
    summary: 'Official NASA science updates covering astrophysics, Earth observation, planetary science, and space telescopes.',
    category: 'Space & Astronomy',
    publisher: 'NASA Science (Official)',
    sourceUrl: 'https://science.nasa.gov/science-news/',
    publishedAt: new Date('2026-11-19T00:00:00Z'),
    trending: true,
    isSampleData: true,
  },
  {
    title: 'Current Science & Open-Access Indian Research Portal',
    summary: 'Peer-reviewed multidisciplinary research and science communication published in collaboration with the Indian Academy of Sciences.',
    category: 'Research',
    publisher: 'Indian Academy of Sciences',
    sourceUrl: 'https://www.ias.ac.in/Journals/Overview/',
    publishedAt: new Date('2026-10-01T00:00:00Z'),
    trending: false,
    isSampleData: true,
  },
];
for (const item of feedSeed) {
  await ScienceItem.findOneAndUpdate({ title: item.title }, item, { upsert: true, new: true });
}

const journalSeed = [
  {
    name: 'Current Science',
    publisher: 'Current Science Association & Indian Academy of Sciences',
    scope: 'Indian',
    discipline: 'Multidisciplinary Science',
    issn: '0011-3891',
    accessType: 'Open Access',
    url: 'https://ojs.currentscience.ac.in/',
    description: 'Multidisciplinary scientific journal covering research articles, reviews, and science policy discussions.',
  },
  {
    name: 'Indian Academy of Sciences Journals',
    publisher: 'Indian Academy of Sciences',
    scope: 'Open-Access',
    discipline: 'Physics, Chemistry, Biosciences, Earth & Math',
    issn: '',
    accessType: 'Online / Open Access',
    url: 'https://www.ias.ac.in/Journals/Overview/',
    description: 'Directory of Indian Academy of Sciences journals including Resonance, Pramana, and Current Science.',
  },
];
for (const j of journalSeed) {
  await JournalEntry.findOneAndUpdate({ name: j.name }, j, { upsert: true, new: true });
}

const sampleOpp = await Opportunity.findOneAndUpdate(
  { title: 'Sample Fellowship / Exam Listing — Replace Before Launch' },
  {
    title: 'Sample Fellowship / Exam Listing — Replace Before Launch',
    organization: 'Sample Research Directory',
    type: 'Fellowship',
    eligibility: 'Sample placeholder for testing search, filters, and deadline display.',
    deadline: new Date(Date.now() + 30 * 24 * 3600 * 1000),
    location: 'India',
    applyUrl: 'https://www.ias.ac.in/',
    summary: 'Sample placeholder entry. Replace with verified official notifications before production use.',
    isSampleData: true,
  },
  { upsert: true, new: true }
);

const liveSeed = await LiveSession.findOneAndUpdate(
  { title: 'Sample Science Seminar: Inquiry-Based Classroom Experiments' },
  {
    title: 'Sample Science Seminar: Inquiry-Based Classroom Experiments',
    speaker: 'Sample Educator Panel',
    sessionType: 'Science Seminar',
    scheduledAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
    streamUrl: 'https://tnsf.co.in/',
    recordingUrl: 'https://tnsf.co.in/thulir-talent-test/',
    description: 'Sample interactive session demonstrating registration and schedule flow.',
  },
  { upsert: true, new: true }
);

const contest = await Contest.findOneAndUpdate(
  { title: 'Sample Short Science Video Challenge (Demo)' },
  {
    title: 'Sample Short Science Video Challenge (Demo)',
    category: 'Everyday Physics & Nature',
    rules: 'Short educational video explaining a real-world scientific concept clearly; community voting enabled once per browser/network.',
    deadline: new Date(Date.now() + 21 * 24 * 3600 * 1000),
    status: 'open',
  },
  { upsert: true, new: true }
);

await ShortVideo.findOneAndUpdate(
  { title: 'Sample Pendulum & Simple Harmonic Motion Demo' },
  {
    title: 'Sample Pendulum & Simple Harmonic Motion Demo',
    description: 'Sample educational video record demonstrating short-video feed, likes, comments, and contest voting.',
    category: 'Physics',
    creatorName: 'Sample Science Educator',
    creatorRole: 'teacher',
    videoUrl: 'https://science.nasa.gov/science-news/',
    storageMode: 'external_url',
    moderationStatus: 'approved',
    contestId: contest._id,
  },
  { upsert: true, new: true }
);

await CommunityPost.findOneAndUpdate(
  { title: 'Sample Discussion: Hands-On Water Quality Testing for Students' },
  {
    title: 'Sample Discussion: Hands-On Water Quality Testing for Students',
    body: 'Sample community post illustrating topic filtering, likes, comments, reporting, and admin verification badges.',
    topic: 'Environment',
    authorName: 'Sample Teacher',
    authorRole: 'teacher',
    authorVerified: true,
    moderationStatus: 'approved',
  },
  { upsert: true, new: true }
);

await NotificationItem.findOneAndUpdate(
  { title: 'Platform Starter Seeded' },
  {
    title: 'Platform Starter Seeded',
    message: 'Sample records are loaded for local testing. Replace sample entries with verified TNSF data before public launch.',
    audienceRole: 'all',
    category: 'system',
    linkUrl: 'https://tnsf.co.in/',
  },
  { upsert: true, new: true }
);

console.log('Seeded sample records (marked as sample/placeholder where applicable). Opportunity ID:', sampleOpp._id, 'Live ID:', liveSeed._id);
await mongoose.disconnect();
