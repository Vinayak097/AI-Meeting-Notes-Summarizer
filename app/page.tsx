'use client'
import { useRef, useState } from 'react'


export default function Page() {
  const fileRef = useRef<HTMLInputElement|null>(null)
  const [transcript, setTranscript] = useState('')
  const [prompt, setPrompt] = useState('Summarize in concise bullet points. Include Action Items at the end.')
  const [summary, setSummary] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(false)
  const [emails, setEmails] = useState('') // comma-separated
  const [subject, setSubject] = useState('')
  const refshare=useRef<HTMLDivElement|null>(null)

  

  const onFile = async (f: File) => {
    const text = await f.text()
    setTranscript(text)
  }

  const handleUpload = () => {
    const f = fileRef.current?.files?.[0]
    if (f) onFile(f)
  }

  const generate = async () => {
    if (!transcript.trim()) return alert('Add a transcript')
    setLoading(true)
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, prompt }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setSummary(data.summary || '')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      alert(msg)
    } finally {
      setLoading(false)
      if(refshare.current){
        refshare.current.scrollIntoView({behavior:"smooth" , block:"start"})
      } 
    }
  }

  const share = async () => {
    if (!summary.trim()) return alert('Generate or paste a summary first')
    const to = emails.split(',').map(e => e.trim()).filter(Boolean)
    if (to.length === 0) return alert('Add at least one recipient email')

    setSending(true)
   
    
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, subject:subject?subject:"Meeting Summary", html: markdownToBasicHtml(summary) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send')
      alert('Email sent!')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      alert(msg)
    } finally {
      setSending(false)
    }
  }

  // Super tiny Markdown → HTML (bold/italics/headings/lists); basic for emails.
  function markdownToBasicHtml(md: string) {
    // Escape HTML
  const entityMap: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => entityMap[c] ?? c)
    let h = esc(md)
    h = h.replace(/^###\s(.+)$/gm, '<h3>$1</h3>')
         .replace(/^##\s(.+)$/gm, '<h2>$1</h2>')
         .replace(/^#\s(.+)$/gm, '<h1>$1</h1>')
         .replace(/^\s*[-*]\s(.+)$/gm, '<li>$1</li>')
         .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
         .replace(/\*(.+?)\*/g, '<i>$1</i>')
    // Wrap list items
    if (/<li>/.test(h)) h = h.replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
    // Paragraphs
    h = h.replace(/^(?!<h\d|<ul|<li)(.+)$/gm, '<p>$1</p>')
    return `<div>${h}</div>`
  }

  return (
    <div style={{ padding: 16, maxWidth: 920, margin: '0 auto', display: 'grid', gap: 12 }}>
      <h1 className='text-center text-xl'>AI Meeting Notes Summarizer</h1>

      <label>Transcript (paste or upload .txt)</label>
      <textarea
      className='border p-4'
        value={transcript}
        onChange={e => setTranscript(e.target.value)}
        rows={10}
        style={{ width: '100%' }}
        placeholder="Paste transcript here..."
      />
      <input className='border cursor-pointer p-2' type="file" accept=".txt" ref={fileRef} onChange={handleUpload} />

      <label className='mt-2'>Custom instruction</label>
      <textarea
        className='border px-2'
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        
        style={{ width: '100%' }}
        placeholder="e.g., Summarize in bullet points for executives; highlight only action items.."
      />

      <button className='p-2 border w-fit rounded-lg px-4  mx-auto ' onClick={generate} disabled={loading}>
        {loading ? 'Generating…' : 'Generate Summary'}
      </button>
      
      <div  ref={refshare} className=' duration-300 transition-all'>
      <label className='mt-6'>Editable summary (you can tweak before sharing)</label>
      <textarea
        className='border p-2'
        value={summary}
        onChange={e => setSummary(e.target.value)}
        rows={12}
        style={{ width: '100%', fontFamily: 'inherit' }}
        placeholder="Summary will appear here…"
      />

      <div className='mt-4' style={{ display: 'grid', gap: 8 }}>
        <input
        className='border p-2'
          value={subject}
          onChange={e => setSubject(e.target.value)}
          placeholder="Email subject default( 'Meeting Summary' )"
        />
        <input
          className='p-2 border '
          value={emails}
          onChange={e => setEmails(e.target.value)} 
          placeholder="Recipients (comma-separated)"
        />
        <button className='w-fit rounded-lg mx-auto  px-4 py-2 border' onClick={share} disabled={sending}>
          {sending ? 'Sending…' : 'Share via Email'}
        </button> 
      </div>
      </div>
    </div>
  )
}