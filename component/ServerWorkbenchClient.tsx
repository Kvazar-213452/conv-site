"use client";
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { GrowthTool } from '@/lib/growth-tools';
import { downloadBlob } from '@/lib/growth-files';
import GrowthControls, { defaultValues } from './GrowthControls';
import ToolStepHeading from './ToolStepHeading';
import FileInput from './FileInput';
import '@/style/main.css';
import '@/style/growth.css';
export default function ServerWorkbenchClient({slug,tool}:{slug:string;tool:GrowthTool}){
  const selectedTool=tool;
  const isUpload=tool.server!.input==='files';
  const minimum=tool.server!.multiple?2:1;
  const accepted=(tool.server!.accept??'').toLowerCase().split(',').map(type=>type.trim()).filter(Boolean);
  const formats=accepted.filter(type=>type.startsWith('.')||type==='image/*')
    .map(type=>type==='image/*'?'Images':type.slice(1).toUpperCase()).join(', ');

  const [text,setText]=useState(selectedTool.example),[second,setSecond]=useState(selectedTool.exampleB??''),[files,setFiles]=useState<File[]>([]),[values,setValues]=useState(()=>defaultValues(selectedTool.fields));
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState<{blob:Blob;name:string;text:string;previewUrl:string|null}|null>(null),[copied,setCopied]=useState(false);
  useEffect(()=>()=>{if(result?.previewUrl)URL.revokeObjectURL(result.previewUrl);},[result]);
  const totalBytes = files.reduce((total, file) => total + file.size, 0);
  const missing=isUpload&&files.length<minimum;
  const officeTooLarge=files.some(file=>/\.(docx|xlsx|pptx)$/i.test(file.name)&&file.size>2*1024*1024);
  const unsupported=accepted.length && !accepted.includes('*/*') && files.find(file=>!accepted.some(type=>
    type.startsWith('.')?file.name.toLowerCase().endsWith(type):
    type.endsWith('/*')?file.type.startsWith(type.slice(0,-1)):type===file.type
  ));
  const uploadError = unsupported?`${unsupported.name} is not supported. Choose ${formats||'a supported file'}.`:officeTooLarge?'Choose an Office file under 2 MiB.':files.length > 8 ? 'Choose at most eight files.'
    : totalBytes > 4 * 1024 * 1024 ? 'Files must not exceed 4 MiB combined.' : '';
  const picker=useRef<HTMLInputElement>(null),request=useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  function invalidate(){setResult(null);setError('');setCopied(false);}
  async function responseError(response:Response){let message='Unable to process this request.';try{message=(await response.json()).error??message;}catch{}return new Error(message);}
  async function loadExample(){invalidate();setText(selectedTool.example);setSecond(selectedTool.exampleB??'');setValues(defaultValues(selectedTool.fields));if(selectedTool.server!.input==='text'){setText(selectedTool.example);return;}setBusy(true);const controller=new AbortController();request.current=controller;
    try{const response=await fetch('/api/convert/'+slug+'?example=1',{signal:controller.signal,cache:'no-store'});if(!response.ok)throw await responseError(response);const blob=await response.blob(),name=/filename="([^"]+)"/.exec(response.headers.get('content-disposition')??'')?.[1]??'example.bin';setFiles(selectedTool.server!.multiple?[new File([blob],'first-'+name,{type:blob.type}),new File([blob],'second-'+name,{type:blob.type})]:[new File([blob],name,{type:blob.type})]);if(picker.current)picker.current.value='';}
    catch(e){setError(e instanceof Error?e.message:'Could not load the example.');}finally{setBusy(false);}
  }
  async function run(){invalidate();if(uploadError)return;if(selectedTool.server!.input==='files'&&(!files.length||selectedTool.server!.multiple&&files.length<2)){setError(selectedTool.server!.multiple?'Choose at least two files.':'Choose a file or load the example.');return;}if(files.length>8||files.reduce((n,f)=>n+f.size,0)>4*1024*1024){setError('Use at most eight files and 4 MiB combined.');return;}if(text.length+second.length>2*1024*1024){setError('Use at most 2 MiB of input text.');return;}
    const controller=new AbortController();request.current=controller;const timeout=setTimeout(()=>controller.abort(),65000);setBusy(true);
    try{const form=new FormData();form.set('values',JSON.stringify(values));form.set('text',text);form.set('second',second);for(const file of files)form.append('files',file);if((await new Response(form).arrayBuffer()).byteLength>4*1024*1024+64*1024)throw new Error('Combined request is too large. Use smaller files or less text.');const response=await fetch('/api/convert/'+slug,{method:'POST',body:form,signal:controller.signal});if(!response.ok)throw await responseError(response);const blob=await response.blob(),name=/filename="([^"]+)"/.exec(response.headers.get('content-disposition')??'')?.[1]??'result.'+selectedTool.extension;const readable=/^(?:text\/|application\/(?:json|toml))/.test(blob.type);setResult({blob,name,previewUrl:/^(?:image\/(?:jpeg|png|webp|gif)|audio\/(?:mpeg|wav|mp4|ogg|flac)|video\/(?:mp4|webm))$/.test(blob.type)?URL.createObjectURL(blob):null,text:readable?await blob.text():`${name}\n${blob.size.toLocaleString()} bytes\nReady to download. No conversion history is saved.`});}
    catch(e){setError(e instanceof Error&&e.name==='AbortError'?'The request timed out or was cancelled. Try a smaller input.':e instanceof Error?e.message:'Unable to convert this input.');}finally{clearTimeout(timeout);setBusy(false);}
  }
  return <>
    <section className="hero">
      <div className="hero-eyebrow">Free · Server conversion · No sign-up</div>
      <h1>{selectedTool.title}</h1>
      <p>{selectedTool.description}</p>
    </section>
    <section className="server-editor" aria-label={selectedTool.title}>
      {selectedTool.server!.warning && <p className="public-format-note"><strong>Before you convert</strong> {selectedTool.server!.warning}</p>}
      <div className="desk-head"><h2>{isUpload?minimum===2?'Add 2–8 files':'Add your file':'Your input'}</h2>
        <button type="button" disabled={busy} onClick={loadExample}>Load example</button>
      </div>
      {(selectedTool.server!.input === 'text' || selectedTool.server!.textLabel) && <div className="panel">
        <div className="panel-header"><label htmlFor="server-input">{selectedTool.server!.textLabel ?? selectedTool.inputLabel ?? 'Input text'}</label></div>
        <textarea id="server-input" value={text} disabled={busy} spellCheck={false} onChange={e => { setText(e.target.value); invalidate(); }} />
      </div>}
      {selectedTool.exampleB !== undefined && <div className="panel">
        <div className="panel-header"><label htmlFor="server-second">{selectedTool.secondInputLabel ?? 'Second input'}</label></div>
        <textarea id="server-second" disabled={busy} spellCheck={false} value={second} onChange={e => { setSecond(e.target.value); invalidate(); }} />
      </div>}
      {selectedTool.server!.input === 'files' && <>
        <FileInput id="server-files" label={selectedTool.server!.multiple ? 'Choose files in output order' : 'Choose input file'} hint={`${formats||'Files'} · 4 MiB total${/DOCX|XLSX|PPTX/.test(formats??'')?' · 2 MiB per Office file':''}`} accept={selectedTool.server!.accept} multiple={selectedTool.server!.multiple} disabled={busy} files={files} inputRef={picker} showSelection={false} onFilesChange={next => { setFiles(next); invalidate(); }} />
        {files.length > 0 && <p className="file-progress" role="status">
          {missing?'Add one more file to continue. ':minimum===2?'Use the arrows to change the order. ':''}
          {files.length} {files.length === 1 ? 'file' : 'files'} · {(totalBytes / 1048576).toFixed(2)} MiB of 4 MiB
        </p>}
        {uploadError && <p role="alert" className="error-bar">{uploadError}</p>}
        {files.length > 0 && <ol className="server-file-list">{files.map((file, index) => <li key={index}>
          <span>{minimum>1?(index+1)+'. ':''}{file.name} · {file.size<1024?file.size+' B':file.size<1048576?(file.size/1024).toFixed(1)+' KiB':(file.size/1048576).toFixed(2)+' MiB'}</span>
          {selectedTool.server!.multiple && <>
            <button className="btn-secondary" type="button" disabled={busy || index === 0} aria-label={'Move ' + file.name + ' up'} onClick={() => { setFiles(previous => { const next = [...previous]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; }); invalidate(); }}>↑</button>
            <button className="btn-secondary" type="button" disabled={busy || index === files.length - 1} aria-label={'Move ' + file.name + ' down'} onClick={() => { setFiles(previous => { const next = [...previous]; [next[index], next[index + 1]] = [next[index + 1], next[index]]; return next; }); invalidate(); }}>↓</button>
          </>}
            <button type="button" className="btn-secondary" disabled={busy} aria-label={'Remove ' + file.name} onClick={() => {
              setFiles(previous => previous.filter((_, position) => position !== index));
              invalidate();
            }}>Remove</button>
        </li>)}</ol>}
      </>}

      {selectedTool.fields.length > 0 && <ToolStepHeading number={2} title="Choose your options" description="The defaults work for most files. Change a setting only when you need to." />}
      {selectedTool.fields.length > 0 && <GrowthControls fields={selectedTool.fields} values={values} disabled={busy} onChange={(key, value) => { setValues(v => ({ ...v, [key]: value })); invalidate(); }} />}
      <p className="upload-privacy">Your input is sent to this site only when you select <strong>{tool.action}</strong>. No conversion history is saved.</p>
      <div className="actions run-action">
        <button className="btn-convert" type="button" disabled={busy || !!uploadError || missing} onClick={run}>{busy ? 'Processing…' : selectedTool.action}</button>
        {busy&&<button type="button" className="btn-secondary" onClick={()=>request.current?.abort()}>Cancel</button>}
          {!busy&&(!isUpload||files.length>0)&&<button className="btn-secondary" type="button" onClick={() => { setText(''); setSecond(''); setFiles([]); if (picker.current) picker.current.value = ''; invalidate(); }}>Clear</button>}
      </div>
      {busy && <p className="tool-feedback" role="status">Processing your file…</p>}
      {error && <p role="alert" className="error-bar">{error}</p>}
      {result && <div aria-live="polite" className="tool-result">
        <div className="desk-head"><h2>Ready to download</h2></div>
        <p>{result.name} · {(result.blob.size/1024).toFixed(1)} KiB</p>
        <div className="actions"><button className="btn-convert" type="button" onClick={() => downloadBlob(result.blob, result.name)}>Download file</button></div>
        {result.previewUrl && result.blob.type.startsWith('audio/') && <div className="public-media-result"><p>Listen to the result</p><audio controls preload="metadata" src={result.previewUrl} /></div>}
        {result.previewUrl && result.blob.type.startsWith('video/') && <div className="public-media-result"><p>Preview the result</p><video controls playsInline preload="metadata" src={result.previewUrl} /></div>}
        {result.previewUrl && result.blob.type.startsWith('image/') && <figure className="public-image-result"><Image src={result.previewUrl} alt="Converted image preview" width={900} height={600} unoptimized /><figcaption>{result.name} · {result.blob.size.toLocaleString()} bytes</figcaption></figure>}
        {['pdf-compressor', 'image-target-size'].includes(slug) && files.length === 1 && <p className="public-size-result">Original: {files[0].size.toLocaleString()} bytes · Result: {result.blob.size.toLocaleString()} bytes · {Math.max(0, (1 - result.blob.size / files[0].size) * 100).toFixed(1)}% smaller</p>}
        {/^text\/|^application\/(json|toml)/.test(result.blob.type)&&<>
        <div className="panel"><div className="panel-header"><label htmlFor="growth-result">Result</label></div><textarea id="growth-result" readOnly value={result.text} spellCheck={false} /></div>
        {!result.text && <p className="tool-feedback" role="status">The converted output is empty. Check whether the source contains extractable content.</p>}
        <div className="actions">

          <button className="btn-secondary" type="button" onClick={async () => { try { await navigator.clipboard.writeText(result.text); setCopied(true); } catch { setError('Select and copy the result manually.'); } }}>{copied ? 'Copied' : 'Copy result text'}</button>
        </div></>}
      </div>}
    </section>
  </>;
}
