import React, { useState } from 'react';
import { X, Check, Copy, Download, Flag, Repeat2, Link2, Send, Heart, MessageCircle, Bookmark, Music2, AtSign } from 'lucide-react';
import type { VideoItem, MessageThread, LanguageCode } from '../types';
import { t } from '../i18n';

/* -------------------- SHARE SHEET - TIKTOK STYLE -------------------- */
interface ShareSheetProps {
  video: VideoItem | null;
  threads: MessageThread[];
  lang: LanguageCode;
  allowDownload?: boolean;
  isVip?: boolean;
  onOpenVip?: () => void;
  onDownloadNoWatermark?: (video: VideoItem) => void;
  onClose: () => void;
  onToggleRepost: (videoId: string) => void;
  onSaveOffline: (videoId: string) => void;
  onSendToThread: (threadId: string, video: VideoItem) => void;
  onIncrementShare: (videoId: string) => void;
}

export const ShareSheet: React.FC<ShareSheetProps> = ({ video, threads, lang, isVip = false, onOpenVip, onDownloadNoWatermark, onClose, onToggleRepost, onSaveOffline, onSendToThread, onIncrementShare }) => {
  const [copied, setCopied] = useState(false);
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  if (!video) return null;
  const handleCopy = () => {
    const url = `${window.location.origin}/?v=${video.id}`;
    navigator.clipboard?.writeText(url).catch(()=>{});
    onIncrementShare(video.id);
    setCopied(true);
    setTimeout(()=>setCopied(false), 1800);
  };
  const filtered = threads.filter(th => th.participantName.toLowerCase().includes(search.toLowerCase()));
  const openApp = (app: string) => {
    const url = `${window.location.origin}/?v=${video.id}`;
    const text = `${video.caption} ${url}`;
    onIncrementShare(video.id);
    if (app==='whatsapp') window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,'_blank');
    if (app==='email') window.open(`mailto:?subject=SHANDE UP&body=${encodeURIComponent(text)}`,'_blank');
    if (app==='sms') window.open(`sms:?body=${encodeURIComponent(text)}`,'_blank');
    if (app==='more') { if (navigator.share) navigator.share({title:'SHANDE UP', text: video.caption, url}).catch(()=>{}); else handleCopy(); }
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div onClick={(e)=>e.stopPropagation()} className="w-full max-w-lg bg-white dark:bg-[#14141B] text-[#161823] dark:text-white rounded-t-3xl sm:rounded-2xl p-4 pb-6 space-y-4 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between"><div className="w-8"/><h2 className="font-bold text-sm">{t(lang,'shareTo')}</h2><button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-800"><X className="w-4 h-4"/></button></div>
        <div className="flex items-center gap-2 bg-[#F1F1F2] dark:bg-zinc-800 rounded-full px-3 h-10"><span>🔍</span><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search" className="flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400"/></div>
        <div><p className="text-xs font-semibold text-zinc-500 mb-2.5">Send to</p><div className="flex gap-4 overflow-x-auto pb-1">
          {filtered.map(th=>{ const sent=sentIds.includes(th.id); return (<button key={th.id} onClick={()=>{ if(!sent){ onSendToThread(th.id, video); setSentIds(p=>[...p, th.id]); } }} className="flex flex-col items-center gap-1.5 min-w-[64px] shrink-0"><div className="relative"><img src={th.participantAvatar} className="w-12 h-12 rounded-full object-cover"/>{sent && <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center"><Check className="w-3 h-3"/></span>}</div><span className="text-[11px] truncate max-w-[64px]">{sent?'Sent':th.participantName.split(' ')[0]}</span></button>); })}
          {filtered.length===0 && <p className="text-xs text-zinc-400 py-2">No friends found</p>}
        </div></div>
        <div className="grid grid-cols-5 gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <button onClick={()=>{ onToggleRepost(video.id); onClose(); }} className="flex flex-col items-center gap-1.5"><div className={`w-12 h-12 rounded-full flex items-center justify-center ${video.isReposted?'bg-[#25F4EE]':'bg-[#F1F1F2] dark:bg-zinc-800'}`}><Repeat2 className="w-5 h-5"/></div><span className="text-[11px]">{video.isReposted?'Reposted':'Repost'}</span></button>
          <button onClick={()=>openApp('whatsapp')} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-[#25D366] text-white flex items-center justify-center font-bold">W</div><span className="text-[11px]">WhatsApp</span></button>
          <button onClick={handleCopy} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center">{copied?<Check className="w-5 h-5 text-emerald-500"/>:<Copy className="w-5 h-5"/>}</div><span className="text-[11px]">{copied?'Copied!':'Copy link'}</span></button>
          <button onClick={()=>openApp('email')} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center">✉️</div><span className="text-[11px]">Email</span></button>
          <button onClick={()=>openApp('sms')} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center">💬</div><span className="text-[11px]">SMS</span></button>
        </div>
        <div className="grid grid-cols-5 gap-2">
          <button onClick={()=>{ onSaveOffline(video.id); onClose(); }} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center"><Download className="w-5 h-5"/></div><span className="text-[11px]">Download</span></button>
          <button onClick={()=>{ if(!isVip){ onOpenVip?.(); return; } onDownloadNoWatermark?.(video); onClose(); }} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center"><Download className="w-5 h-5"/></div><span className="text-[10px] font-bold text-center leading-tight">No Watermark</span></button>
          <button onClick={onClose} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center"><Flag className="w-5 h-5"/></div><span className="text-[11px]">Report</span></button>
          <button onClick={onClose} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center">🚫</div><span className="text-[10px] text-center leading-tight">Not interested</span></button>
          <button onClick={()=>openApp('more')} className="flex flex-col items-center gap-1.5"><div className="w-12 h-12 rounded-full bg-[#F1F1F2] dark:bg-zinc-800 flex items-center justify-center"><Link2 className="w-5 h-5"/></div><span className="text-[11px]">More</span></button>
        </div>
      </div>
    </div>
  );
};
