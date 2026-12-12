import React, { useState } from 'react';

export default function JournalScreening({ articles, api, initialText, initialArticleId, onReturn }) {
  const [articleId, setArticleId] = useState(initialArticleId);
  const [text, setText] = useState(initialText);
  const [useQuetext, setUseQuetext] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function check(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const input = articleId ? { articleId } : { text };
      setResult(await api('/screening/check', { method: 'POST', body: JSON.stringify({ ...input, useQuetext }) }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel screening">
    <h2>Journal originality screening</h2>
    <p>Compare a manuscript with published articles in the TNSF archive. A saved article is excluded from its own comparison.</p>
    <form onSubmit={check} onChange={() => { setResult(null); setError(''); }}>
      <fieldset disabled={busy}>
        <label>Manuscript source
          <select value={articleId} onChange={e => setArticleId(e.target.value)}>
            <option value="">Paste manuscript text</option>
            {articles.map(a => <option key={a._id} value={a._id}>{a.title} ({a.status})</option>)}
          </select>
        </label>
        {!articleId && <label>Manuscript text (at least 40 words)
          <textarea required rows={7} maxLength={1000000} value={text} onChange={e => setText(e.target.value)} />
        </label>}
        <label className="consent"><input type="checkbox" checked={useQuetext} onChange={e => setUseQuetext(e.target.checked)} />
          Include a Quetext plagiarism report. I have permission to send the manuscript to Quetext.</label>
        <div className="row-actions">
          <button className="btn primary" type="submit">{busy ? 'Checking…' : 'Run screening'}</button>
          {onReturn && <button className="btn secondary" type="button" onClick={onReturn}>Return to article form</button>}
        </div>
      </fieldset>
    </form>
    {error && <p role="alert" className="alert">{error}</p>}
    {result && <section aria-live="polite">
      {!result.eligible ? <p className="alert">{result.message} Current word count: {result.wordCount}.</p> : <>
        <h3>Manuscript overlap</h3>
        <p><strong>{result.coveragePercent}%</strong> · {result.matchedWords} of {result.wordCount} words matched across {result.sourceCount} published sources checked.</p>
        <p>{result.interpretation}</p>
        {!result.sourceCount ? <p>Add a published article with full text or an abstract to build the comparison archive.</p> :
          !result.internalMatches.length && <p>No five-word sequence matched in the checked sources.</p>}
        {result.internalMatches.map(m => <article key={m.articleId} className="source-match">
          <h4><a href={'/article/' + encodeURIComponent(m.slug)} target="_blank" rel="noreferrer">{m.title}</a></h4>
          <p>{m.similarityPercent}% of manuscript · {m.matchedWords} words · {m.sourceField}</p>
          {m.evidence.map(e => <div className="evidence" key={e.word}>
            <div><b>Manuscript · word {e.word}</b><p>{e.manuscript}</p></div>
            <div><b>Published source</b><p>{e.source}</p></div>
          </div>)}
        </article>)}
        {result.quetext && <div><h4>Quetext plagiarism report</h4>
          <p>{{ clear: 'Scan complete. No overlap reported.', match: 'Quetext found text overlap.',
            pending: 'Still processing. Run screening again to resume this report.',
            unavailable: 'Quetext unavailable. Check the API key and word quota.',
            too_long: 'Quetext accepts up to 50,000 words per report.' }[result.quetext.status]}</p>
          {Number.isFinite(result.quetext.score) && <p>Similarity: {result.quetext.score}%</p>}
          {result.quetext.phrase && <blockquote>{result.quetext.phrase}</blockquote>}
          {result.quetext.url && <a href={result.quetext.url} target="_blank" rel="noreferrer">View matching source</a>}
        </div>}
      </>}
    </section>}
  </section>;
}
