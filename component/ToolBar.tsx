'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft, CircleHelp, X} from 'lucide-react';
import {SaveTool} from './SavedTools';

function toolHelp(){
  const main=document.querySelector('main');
  if(!main)return [];
  const steps=Array.from(main.querySelectorAll('.seo-content > ol:first-of-type > li'),item=>item.textContent?.trim()||'').filter(Boolean);
  if(steps.length)return steps;
  const action=main.querySelector('.btn-convert')?.textContent?.trim();
  const field=main.querySelector('textarea:not([readonly]), input:not([type=hidden]),select');
  const label=field?.getAttribute('aria-label')||field?.closest('.panel')?.querySelector('.panel-title')?.textContent;
  return [
    main.querySelector('.hero p')?.textContent||'',
    field?.getAttribute('type')==='file'?'Choose a file from your device.':label?'Enter your data in “'+label.trim()+'”.':'Replace the example with your own values.',
    action?'Select “'+action+'” to see your result.':'Check the result as you edit the input.'
  ].filter(Boolean);
}

export default function ToolBar(){
  const path=usePathname();
  const dialog=useRef<HTMLDialogElement>(null);
  const [steps,setSteps]=useState<string[]>([]);
  const isTool=/^\/tools\/[a-z0-9-]+$/.test(path);
  useEffect(()=>{
    const main=document.querySelector('main');
    if(!isTool||!main)return;
    const onShortcut=(e:KeyboardEvent)=>{
      if(e.key!=='Enter'||!(e.ctrlKey||e.metaKey)||e.isComposing||e.repeat)return;
      if(!(e.target instanceof HTMLElement)||!e.target.matches('textarea:not([readonly]),input:not([type=file])'))return;
      const button=main.querySelector<HTMLButtonElement>('.btn-convert');
      if(button&&!button.disabled){e.preventDefault();button.click();}
    };
    // Only reveal an offscreen result after a deliberate action, never on page load.
    let watch:MutationObserver|undefined;
    let timer:number|undefined;
    function observeAction(e:MouseEvent){
      if(!(e.target instanceof Element)||!e.target.closest('.btn-convert')||!main)return;
      watch?.disconnect();
      window.clearTimeout(timer);
      watch=new MutationObserver(()=>{
        const result=main.querySelector<HTMLElement>('[role=alert]:not(:empty),.desk-ready,.tool-result,.api-lookup-result,.deepseek-result,.panel.has-output,.output-pre:not(.empty,.loading):not(.seo-content *),.panel:has(textarea[readonly]:not(:placeholder-shown)[id=tool-output]),div[aria-live=polite]:has(.tool-step-heading)');
        if(!result||!result.getClientRects().length)return;
        watch?.disconnect();
        const rect=result.getBoundingClientRect();
        if(rect.top<0||rect.top>window.innerHeight-180)result.scrollIntoView({block:'start'});
      });
      watch.observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
      timer=window.setTimeout(()=>watch?.disconnect(),70000);
    }
    main.addEventListener('keydown',onShortcut);
    main.addEventListener('click',observeAction,true);
    return ()=>{
      watch?.disconnect();window.clearTimeout(timer);
      main.removeEventListener('keydown',onShortcut);
      main.removeEventListener('click',observeAction,true);
    };
  },[path,isTool]);
  if(!isTool)return null;
  const slug=path.split('/')[2];
  const title=slug.split('-').map(word=>/^(json|pdf|jpg|html|xml|css|csv|qr|png|heic|ocr|sql|ai|seo|url)$/.test(word)?word.toUpperCase():word[0]?.toUpperCase()+word.slice(1)).join(' ');
  return <div className="tool-nav">
    <Link prefetch={false} href="/tools"><ArrowLeft size={16}/>All tools</Link>
    <button className="help-trigger" type="button" onClick={()=>{setSteps(toolHelp());dialog.current?.showModal()}}><CircleHelp size={17}/>How to use</button>
    <SaveTool title={title} slug={slug} label/>
    <dialog ref={dialog} className="saved-dialog" aria-labelledby="usage-title">
      <div>
        <div className="saved-heading"><h2 id="usage-title">{title}</h2><button type="button" aria-label="Close instructions" onClick={()=>dialog.current?.close()}><X size={20}/></button></div>
        <ol>{steps.map((step,i)=><li key={i}>{step}</li>)}</ol>
        <button type="button" className="help-back" onClick={()=>dialog.current?.close()}>Back to tool</button>
      </div>
    </dialog>
  </div>;
}
