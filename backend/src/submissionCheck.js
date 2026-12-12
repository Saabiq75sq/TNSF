import { createHash } from 'node:crypto';
import { filterText } from './moderation.js';
import { Article, CommunityPost, ShortVideo } from './models.js';

function words(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[\u200B-\u200D\uFEFF]/g, '').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) || [];
}

export function contentKey(text) {
  return createHash('sha256').update(words(text).join(' ')).digest('hex');
}

export function prepareCheck(fields, textFields) {
  const blocked = Object.keys(fields).find(key => filterText(fields[key]).removed);
  if (blocked) return { error: 'A blocked word was found in ' + blocked + '. Edit it and submit again.' };
  const phrases = new Set();
  const shortFields = new Set();
  for (const key of textFields) {
    const tokens = words(fields[key] || '');
    if (tokens.length && tokens.length < 5) shortFields.add(tokens.join(' '));
    for (let i = 4; i < tokens.length; i++) phrases.add(tokens.slice(i - 4, i + 1).join(' '));
  }
  if (!phrases.size && !shortFields.size) return { error: 'Enter readable text before submitting.' };
  return {
    matches(text) {
      const tokens = words(text || '');
      if (tokens.length < 5 && shortFields.has(tokens.join(' '))) return true;
      for (let i = 4; i < tokens.length; i++) {
        if (phrases.has(tokens.slice(i - 4, i + 1).join(' '))) return true;
      }
      return false;
    },
  };
}

// Read only visible sources and stop as soon as an overlap is found.
export async function checkSubmission(fields, textFields) {
  const check = prepareCheck(fields, textFields);
  if (check.error) return check.error;
  const collections = [
    [Article, { status: 'published' }, 'title abstract +fullText', ['title','abstract','fullText']],
    [CommunityPost, { moderationStatus: 'approved' }, 'title body comments.body', ['title','body']],
    [ShortVideo, { moderationStatus: 'approved' }, 'title description comments.body', ['title','description']],
  ];
  for (const [model, filter, projection, keys] of collections) {
    const cursor = model.find(filter).select(projection).lean().cursor({ batchSize: 10 });
    try {
      for await (const item of cursor) {
        if (keys.some(key => check.matches(item[key])) || item.comments?.some(c => check.matches(c.body))) {
          return 'Text overlaps with published content in “' + item.title + '”. Edit the matching text and submit again.';
        }
      }
    } finally {
      await cursor.close();
    }
  }
  return '';
}

export function manuscriptWordCount(text) { return words(text).length; }
