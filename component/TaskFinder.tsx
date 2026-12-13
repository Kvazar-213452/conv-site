'use client';
import {useState} from 'react';
import {ArrowUpRight, FileText, Image, Braces, Calculator, Type} from 'lucide-react';

const tasks = [
  ['PDF',FileText,[
    ['Combine several PDFs','pdf-merger'],['Reduce the file size','pdf-compressor'],
    ['Split a document','pdf-splitter'],['Convert to Word','pdf-to-word']]],
  ['Image',Image,[
    ['Resize to exact dimensions','image-resizer'],['Compress a photo','image-compressor'],
    ['Change file format','image-format-converter'],['Extract text from a photo','image-to-text']]],
  ['Text',Type,[
    ['Count words and characters','word-counter'],['Compare two texts','text-diff'],
    ['Find and replace words','text-find-replace'],['Save as PDF','text-to-pdf']]],
  ['JSON',Braces,[
    ['Format or minify','json-formatter'],['Find syntax errors','json-validator'],
    ['Convert to CSV','json-to-csv'],['Compare two documents','json-diff']]],
  ['Math',Calculator,[
    ['Calculate a percentage','percentage-calculator'],['Find a discounted price','discount-calculator'],
    ['Convert units','unit-converter'],['Find an average','average-statistics-calculator']]]
] as const;

export default function TaskFinder(){
  const [active, choose] = useState(0);
  return <section className="task-finder" aria-label="Find a tool by task">
    <h2>What are you working with?</h2>
    <div role="group" aria-label="Choose a task category">
      {tasks.map(([name,Icon],index)=><button type="button" aria-pressed={active===index}
        key={name} onClick={()=>choose(index)}><Icon size={20}/>{name}</button>)}
    </div>
    <ul aria-live="polite">{tasks[active][2].map(([label,slug])=>
      <li key={slug}><a href={'/tools/'+slug}>{label}<ArrowUpRight size={17}/></a></li>)}</ul>
  </section>;
}
