import React, { useState } from 'react';

export default function JournalSubmission({ request, apiBase, onPublished }) {
  const [form, setForm] = useState({ title: '', abstract: '', fullText: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [slug, setSlug] = useState('');

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError('');
    setSourceUrl('');
    setSlug('');
  }

  async function importText(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    setError('');
    setSourceUrl('');
    setSlug('');
    if (!file.name.toLowerCase().endsWith('.txt') || file.size > 400000) {
      setError('Choose a UTF-8 .txt file up to 400 KB.');
      return;
    }
    setBusy(true);
    try {
      const fullText = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      if (fullText.length > 100000) throw new Error();
      setForm(prev => ({ ...prev, fullText }));
    } catch { setError('Use UTF-8 plain text with up to 100,000 characters.'); }
    finally { setBusy(false); }
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSourceUrl('');
    setSlug('');
    try {
      const res = await request(apiBase + '/articles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.sourceUrl) setSourceUrl(data.sourceUrl);
      if (!res.ok) throw new Error(data.error || 'Could not publish. Please try again.');
      setSlug(data.slug);
      setForm({ title: '', abstract: '', fullText: '' });
      await onPublished();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <form className="form-card" onSubmit={submit}>
    <h3>Publish a journal article</h3>
    <p>Submit your own, unpublished writing. Selecting Check and publish sends your title, abstract and complete manuscript to Quetext for a plagiarism report. Your article publishes after the word, archive and Quetext checks pass.</p>
    <fieldset disabled={busy} className="form-grid" style={{ border: 0, padding: 0, margin: 0 }}>
      <label className="wide">Article title<input name="title" required minLength={4} maxLength={300} value={form.title} onChange={change} /></label>
      <label className="wide">Abstract<textarea name="abstract" required minLength={20} maxLength={10000} value={form.abstract} onChange={change} /></label>
      <label>Import manuscript (.txt)<input type="file" accept=".txt,text/plain" onChange={importText} /></label>
      <label className="wide">Manuscript (at least 40 words)<textarea name="fullText" rows={7} required maxLength={100000} value={form.fullText} onChange={change} /></label>
      <div><button className="btn primary" type="submit">{busy ? 'Processing…' : 'Check and publish'}</button></div>
    </fieldset>
    {error && <p role="alert" className="alert-msg">{error} {sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer">View matching source</a>}</p>}
    {slug && <p role="status" className="ok-msg">Journal article published. <a href={'/article/' + encodeURIComponent(slug)}>Read your article</a></p>}
  </form>;
}
