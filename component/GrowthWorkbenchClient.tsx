"use client";
import Link from 'next/link';
import { useState } from 'react';
import type { GrowthTool } from '@/lib/growth-tools';
import { calculateGrowth, type GrowthResult } from '@/lib/growth-transforms';
import { downloadBlob } from '@/lib/growth-files';
import TableInputEditor from './TableInputEditor';
import GrowthControls, { defaultValues } from './GrowthControls';
import DesignPreviews from './DesignPreviews';
import {ArrowRight, RotateCcw, CheckCircle2} from 'lucide-react';
import '@/style/main.css';
import '@/style/growth.css';
export default function GrowthWorkbenchClient({ tool }: { tool: GrowthTool }) {
  const { slug } = tool;
  const [input, setInput] = useState(tool.example), [second, setSecond] = useState(tool.exampleB ?? '');
  const [values, setValues] = useState(() => { const initial=defaultValues(tool.fields); if(slug==='countdown-timer'&&typeof window!=='undefined'){const params=new URLSearchParams(window.location.search); for(const key of ['date','time','event'])if(params.has(key))initial[key]=params.get(key)??'';}return initial; });
  const [result, setResult] = useState<GrowthResult | null>(null), [error, setError] = useState(''), [copied, setCopied] = useState(false);
  const hasInput = tool.kind === 'text' && slug !== 'percentage-calculator';
  const splitBill=slug==='tip-split-calculator';
  const [busy,setBusy] = useState(false);
  const external = ['website-speed-test','api-response-time-tester','ssl-certificate-checker','domain-age-checker','email-deliverability-checker'].includes(slug);
  const needsDate=tool.fields.some(field=>field.type==='date'&&field.key!=='asOf'&&!values[field.key]);
  const labels = values.mode==='change'?['Original value (A)','New value (B)']:values.mode==='ratio'?['Part (A)','Total (B)']:['Percentage (A)','Number (B)'];
  const fields = slug==='percentage-calculator'?tool.fields.map((field,i)=>i?{...field,label:labels[i-1]}:field):tool.fields;
  const [backup,setBackup]=useState<{input:string;second:string;values:typeof values}|null>(null);
  function replaceInput(example:boolean){
    setBackup({input,second,values});
    invalidate();
    if(!example){
      setInput('');setSecond('');
      document.getElementById(splitBill?'growth-second':'growth-input')?.focus();
      return;
    }
    setInput(tool.example); setSecond(tool.exampleB??''); setValues(defaultValues(fields));
  };
  function invalidate() { setResult(null); setError(''); setCopied(false); }
  async function run() {
    setBackup(null);
    invalidate();
    setBusy(true);
    try {
      const blank=fields.find(field=>(field.type==='number'||(field.type==='date'&&field.key!=='asOf'))&&!values[field.key]?.trim());
      if(blank)throw new Error('Enter a value for '+blank.label+'.');

      if (input.length + second.length > 2 * 1024 * 1024) throw new Error('Use at most 2 MiB of input text per conversion.');
      if (slug === 'api-response-time-tester') {
        const target = new URL(values.url || input.trim());
        if (target.protocol !== 'https:' && target.protocol !== 'http:') throw new Error('Use an HTTP or HTTPS URL.');
        const start = performance.now();
        try { const response = await fetch(target, { method: 'GET', mode: 'cors', cache: 'no-store' }); const elapsed = performance.now() - start; const body = await response.text(); setResult({ text: `URL: ${target.href}\nStatus: ${response.status} ${response.statusText}\nBrowser-observed response time: ${elapsed.toFixed(0)} ms\nResponse body read: ${new Blob([body]).size.toLocaleString()} bytes\n\nThis measurement is from your browser and includes network conditions. CORS restrictions may prevent reading some endpoints; it is not a server-side uptime monitor.` }); return; }
        catch (error) { throw new Error(error instanceof Error ? `Request could not be read by this browser (often due to CORS): ${error.message}` : 'Request failed or was blocked by CORS.'); }
      }
      if (slug === 'website-speed-test' || slug === 'ssl-certificate-checker') {
        const target = new URL(input.trim());
        if (!['https:', 'http:'].includes(target.protocol)) throw new Error('Enter an HTTP or HTTPS URL.');
        const start = performance.now();
        try {
          const response = await fetch(target.href, { mode: 'cors', cache: 'no-store' });
          const elapsed = performance.now() - start;
          const bytes = new Blob([await response.arrayBuffer()]).size;
          setResult({ text: `${slug === 'website-speed-test' ? 'Browser-observed response test' : 'HTTPS connection check'}\nURL: ${target.href}\nStatus: ${response.status} ${response.statusText}\nResponse time: ${elapsed.toFixed(0)} ms\nReadable response bytes: ${bytes.toLocaleString()}\n\nThis browser measurement depends on your connection and CORS access. It is not a Lighthouse/PageSpeed score or a complete certificate-chain and expiry audit.${slug === 'ssl-certificate-checker' && target.protocol !== 'https:' ? '\nWarning: this URL uses HTTP, not HTTPS.' : ''}` }); return;
        } catch (reason) { throw new Error(reason instanceof Error ? `The browser could not read this URL (often due to CORS): ${reason.message}` : 'The request failed or was blocked by browser security.'); }
      }
      if (slug === 'domain-age-checker') {
        const domain = input.trim().replace(/^https?:\/\//i, '').split(/[/?#:]/)[0].toLowerCase();
        if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) throw new Error('Enter a valid domain name, such as example.com.');
        const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, { headers: { Accept: 'application/rdap+json, application/json' } });
        if (!response.ok) throw new Error(`The public RDAP lookup returned ${response.status}. Some registries do not publish a creation date.`);
        const record = await response.json();
        const created = record.events?.find((event: { eventAction?: string }) => event.eventAction === 'registration')?.eventDate;
        if (!created) throw new Error('This registry did not return a registration date.');
        const date = new Date(created), age = Math.max(0, (Date.now() - +date) / 86400000 / 365.2425);
        setResult({ text: `Domain: ${domain}\nRegistration date (RDAP): ${date.toLocaleDateString()}\nApproximate age: ${age.toFixed(1)} years\n\nThis is the registry's registration date where available. It does not show when a website first launched or whether ownership changed.` }); return;
      }
      if (slug === 'email-deliverability-checker') {
        const domain = input.trim().toLowerCase().replace(/^@/, '');
        if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) throw new Error('Enter a domain such as example.com.');
        const lookup = async (name: string, type: string) => { const url = new URL('https://dns.google/resolve');url.searchParams.set('name',name);url.searchParams.set('type',type);const response=await fetch(url);if(!response.ok)throw new Error('DNS-over-HTTPS lookup failed.');return response.json(); };
        const [mx, spf, dmarc] = await Promise.all([lookup(domain,'MX'),lookup(domain,'TXT'),lookup(`_dmarc.${domain}`,'TXT')]);
        const txt=(x: {Answer?:{data:string}[]})=>(x.Answer??[]).map(a=>a.data.replace(/^"|"$/g,''));
        const spfRecords=txt(spf).filter((x:string)=>x.startsWith('v=spf1'));
        const dmarcRecords=txt(dmarc).filter((x:string)=>x.toLowerCase().startsWith('v=dmarc1'));
        setResult({ text: `Domain: ${domain}\nMX records: ${(mx.Answer??[]).map((x:{data:string})=>x.data).join('\n')||'None found'}\nSPF TXT: ${spfRecords.join('\n')||'No SPF record found'}\nDMARC TXT: ${dmarcRecords.join('\n')||'No DMARC record found'}\n\nDNS presence checks only. This does not send mail or test inbox placement, IP reputation, DKIM signing or provider-specific policy.` }); return;
      }
      setResult(calculateGrowth(slug, input, values, second));
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to process this input.'); } finally {setBusy(false);}
  }
  const firstLine=result?.text.split('\n',1)[0]??'';
  const compact = !!result && (slug.includes('calculator')||slug==='image-aspect-ratio-resizer') && firstLine.length<110;
  return <>
    <section className="hero"><div className="hero-eyebrow">{external?'Online lookup · Sends a network request':'On this device · No upload'}</div><h1>{tool.title}</h1><p>{tool.description}</p></section>
    <section className="work-desk" aria-label={tool.title}>
      <div className="work-input" onChange={()=>setBackup(null)}>
        <div className="desk-head"><h2>{hasInput?'Input':'Settings'}</h2>
          <button type="button" disabled={busy} onClick={()=>replaceInput(true)}><RotateCcw size={15}/>{hasInput&&tool.example?'Load example':'Reset'}</button>
        </div>
        {backup&&<div className="restore-input" role="status">Input replaced
          <button type="button" onClick={()=>{
            setInput(backup.input);setSecond(backup.second);setValues(backup.values);
            setBackup(null);invalidate();
          }}>Undo</button>
        </div>}
        {hasInput && tool.tableInput && <TableInputEditor headers={tool.tableInput.headers} value={input} onChange={value => { setBackup(null); setInput(value); invalidate(); }} />}
        {hasInput && !tool.tableInput && <>
          {!splitBill&&<><label htmlFor="growth-input">{tool.inputLabel ?? (slug==='list-compare'?'List A':'Your text')}</label>
          <textarea id="growth-input" disabled={busy} spellCheck={false} value={input} placeholder={tool.example||'Paste or type here'} onFocus={e=>{if(input===tool.example)e.target.select()}} onChange={e=>{setInput(e.target.value);invalidate()}} /></>}
          {tool.exampleB!==undefined && <>
            <label htmlFor="growth-second">{tool.secondInputLabel??'List B'}</label>
            <textarea id="growth-second" disabled={busy} spellCheck={false} value={second} onChange={e=>{setSecond(e.target.value);invalidate()}}/>
          </>}
          <div className="desk-meta"><span>{input===tool.example&&input?'Sample input · ':''}{((splitBill?0:input.length)+second.length).toLocaleString('en')} characters</span>
            <button type="button" disabled={busy} onClick={()=>replaceInput(false)}>Clear</button>
          </div>
        </>}
        {fields.length>0&&<GrowthControls fields={fields} values={values} disabled={busy} onChange={(key,value)=>{setBackup(null);setValues(v=>({...v,[key]:value}));invalidate()}}/>}
        <div className="actions run-action"><button type="button" className="btn-convert" disabled={busy||needsDate} onClick={run}>{busy?'Working…':tool.action}<ArrowRight size={18}/></button></div>
        {needsDate&&<p className="tool-feedback" role="status">Choose a date to continue.</p>}
        {error&&<p role="alert" className="error-bar">{error}</p>}
      </div>
      <div className="work-output" aria-busy={busy}>
        {!result&&<div className="desk-empty"><h2>{busy?'Working…':'How to get your result'}</h2>
          <ol>{tool.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>
        </div>}
        {result && <div aria-live="polite" className="desk-ready">
          <div className="desk-head"><h2><CheckCircle2 size={20}/>Result</h2>
            <button type="button" onClick={()=>{document.querySelector<HTMLElement>('.work-input textarea,.work-input input,.work-input select')?.focus()}}>Back to input</button>
          </div>
          {compact&&<strong className="desk-answer">{firstLine}</strong>}
          {slug==='image-aspect-ratio-resizer'&&<Link prefetch={false} href="/tools/image-resizer">Resize an image to these dimensions →</Link>}
        {result.notice && <p role="status">{result.notice}</p>}
        <DesignPreviews result={result} />
        {['business-card-maker','barcode-generator'].includes(slug) && <iframe title={`${tool.title} preview`} sandbox="" srcDoc={result.text} style={{ width: '100%', minHeight: 260, border: '1px solid var(--border, #d9ded8)', borderRadius: 12, background: '#fff' }} />}
        {result.grid && <div className="css-grid-preview" aria-label="Generated CSS Grid preview" style={{ display: 'grid', gridTemplateColumns: result.grid.template, gap: result.grid.gap }}>{Array.from({ length: result.grid.items }, (_, i) => <div key={i}>{i + 1}</div>)}</div>}
        {result.preview && <div className="growth-preview-stage" aria-label="Generated CSS preview"><div className={'growth-design-preview ' + (slug === 'css-gradient-generator' ? 'growth-gradient-preview' : slug === 'css-text-shadow-generator' ? 'growth-shadow-preview' : '')} style={result.preview}><span>Preview</span></div></div>}
        <div className="panel"><textarea aria-label="Full result" id="growth-result" readOnly spellCheck={false} value={result.text} /></div>
        {!result.text && <p role="status">{slug.includes('extractor') ? 'No matching candidates found.' : 'The result is empty.'}</p>}
        <div className="actions"><button className="btn-secondary" onClick={async () => { try { await navigator.clipboard.writeText(result.text); setCopied(true); } catch { setError('Clipboard unavailable. Select and copy the result manually.'); } }}>{copied ? 'Copied' : 'Copy result'}</button><button className="btn-secondary" onClick={() => downloadBlob(new Blob([result.text], { type: ['ean13-barcode-generator','barcode-generator','business-card-maker'].includes(slug) ? 'image/svg+xml;charset=utf-8' : 'text/plain;charset=utf-8' }), `${slug}.${slug === 'srt-to-vtt' ? (values.direction === 'srt-vtt' ? 'vtt' : 'srt') : slug === 'subtitle-time-shifter' ? values.format : tool.extension}`)}>Download result</button></div>
      </div>}
      </div>
    </section>
  </>;
}
