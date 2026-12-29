import Link from 'next/link';
import { MessagesSquare, BriefcaseBusiness, FlaskConical, SquareTerminal, Workflow, ChartNoAxesCombined, Activity, BookOpen, Wrench, Library, ArrowUpRight } from 'lucide-react';
import { tools } from '@/lib/tools';

export const metadata = {title:'Explore'};
const icons = [MessagesSquare, BriefcaseBusiness, FlaskConical, SquareTerminal, Workflow, ChartNoAxesCombined, Activity, BookOpen, Wrench, Library];

export default function Explore(){
  return <div className="wrap page">
    <h1>Explore</h1>
    <p className="mt-4 text-muted">Start with a question, trace a project or run an experiment.</p>
    <div className="mt-10 grid gap-x-10 sm:grid-cols-2">
      {tools.map(({href,label,detail},i)=>{
        const Icon=icons[i];
        return <Link key={href} href={href} className="group flex items-start gap-4 border-t border-border py-6">
          <Icon size={21} className="mt-1 shrink-0"/>
          <div><h2 className="!text-lg">{label}</h2><p className="mt-1 text-sm leading-relaxed text-muted">{detail}</p></div>
          <ArrowUpRight size={17} className="mt-1 ml-auto shrink-0 text-muted transition-transform group-hover:translate-x-1"/>
        </Link>
      })}
    </div>
  </div>
}
