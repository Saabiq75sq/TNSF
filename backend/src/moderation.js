import { readFileSync } from 'node:fs';

const dictionary = JSON.parse(readFileSync(new URL('./data/badwords.json', import.meta.url), 'utf8'));
const uploadedWords = Object.values(dictionary).flat();
// Local, configurable whole-word profanity filter. No external API required.
const defaults = ['fuck','fucking','fucker','motherfucker','shit','bullshit','bitch','asshole','bastard','dickhead','pundai','punda','poolu','oombu','oombuda','otha','oththa','thevidiya','thevdiya','தேவடியா','புண்டை','ஊம்பு','ஊம்புடா','ஓத்தா','ஒத்தா'];
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function createFilter(extra = '') {
  const words = [...new Set([...defaults, ...uploadedWords, ...extra.split(',')].map(w => w.normalize('NFKC').trim().toLowerCase()).filter(Boolean))].sort((a,b) => b.length-a.length);
  const pattern = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${words.map(escapeRegex).join('|')})(?![\\p{L}\\p{M}\\p{N}])`, 'giu');
  return text => {
    if (typeof text !== 'string') return {text, removed:0};
    let removed = 0;
    const cleaned = text.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(pattern, () => { removed++; return ''; });
    return {text: removed ? cleaned.replace(/[ \t]{2,}/g,' ').trim() : text, removed};
  };
}
export const filterText = createFilter(process.env.MODERATION_EXTRA_WORDS || '');
export function moderateFields(fields) {
  return (req,res,next) => {
    let removed = 0;
    for (const field of fields) {
      if (typeof req.body?.[field] !== 'string') continue;
      const result = filterText(req.body[field]);
      req.body[field] = result.text;
      removed += result.removed;
      if (result.removed && !result.text.trim() && ['title','body'].includes(field)) {
        return res.status(400).json({error:'Please enter meaningful text without inappropriate words.', moderation:{removed}});
      }
    }
    if (removed) {
      const json = res.json.bind(res);
      res.json = data => json({...data, moderation:{removed}, ...(data.message ? {message: `${data.message} Inappropriate words were automatically removed.`} : {})});
    }
    next();
  };
}
