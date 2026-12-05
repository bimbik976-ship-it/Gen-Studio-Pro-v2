import React, {useState} from 'react';
import {Sparkles, Flower2} from 'lucide-react';
import {SpaDecorationGenerator} from './SpaDecorationGenerator';
import {SpaVisualStudio} from './SpaVisualStudio';
import {KieKeyStatus} from '../types';
interface Props {keyStatus:KieKeyStatus;onOpenKeyModal:()=>void;onUseInImageGenerator?:(prompt:string)=>void;}
export const SpaWorkspace:React.FC<Props>=props=>{
 const [mode,setMode]=useState<'analyzer'|'visual'>('analyzer');
 return <div className="space-y-4">
  <div className="grid grid-cols-2 gap-2 rounded-xl border border-stone-200 bg-white p-1.5">
   <button type="button" onClick={()=>setMode('analyzer')} className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-2 text-xs font-semibold ${mode==='analyzer'?'bg-stone-900 text-white':'text-stone-600 hover:bg-stone-50'}`}><Flower2 className="h-4 w-4"/>Spa Decor Analyzer</button>
   <button type="button" onClick={()=>setMode('visual')} className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-2 text-xs font-semibold ${mode==='visual'?'bg-stone-900 text-white':'text-stone-600 hover:bg-stone-50'}`}><Sparkles className="h-4 w-4"/>Spa Visual Studio</button>
  </div>
  {mode==='analyzer'?<SpaDecorationGenerator {...props}/>:<SpaVisualStudio {...props}/>}
 </div>;
};
