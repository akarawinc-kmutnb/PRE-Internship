import { ArrowRight, Award, Briefcase, Building2, Calendar, CalendarCheck, CalendarPlus, Check, CheckCircle, ClipboardCheck, Clock, Copy, Download, Eye, FileCheck, FileCheck2, FilePlus, FileSignature, FileSpreadsheet, FileText, Files, GitBranch, GraduationCap, Hand, ListPlus, LogOut, NotebookPen, Pencil, PenTool, Plus, Save, Send, Settings, ShieldCheck, Trash2, Undo2, UploadCloud, UserCheck, UserPlus, X } from 'lucide-react';

const MAP = { 'arrow-right': ArrowRight, award: Award, briefcase: Briefcase, 'building-2': Building2, calendar: Calendar, 'calendar-check': CalendarCheck, 'calendar-plus': CalendarPlus, check: Check, 'check-circle': CheckCircle, 'clipboard-check': ClipboardCheck, clock: Clock, copy: Copy, download: Download, eye: Eye, 'file-check': FileCheck, 'file-check-2': FileCheck2, 'file-plus': FilePlus, 'file-signature': FileSignature, 'file-spreadsheet': FileSpreadsheet, 'file-text': FileText, files: Files, 'git-branch': GitBranch, 'graduation-cap': GraduationCap, hand: Hand, 'list-plus': ListPlus, 'log-out': LogOut, 'notebook-pen': NotebookPen, pencil: Pencil, 'pen-tool': PenTool, plus: Plus, save: Save, send: Send, settings: Settings, 'shield-check': ShieldCheck, 'trash-2': Trash2, 'undo-2': Undo2, 'upload-cloud': UploadCloud, 'user-check': UserCheck, 'user-plus': UserPlus, x: X };

export default function Icon({ name }) {
  const C = MAP[name];
  return C ? <C className="lucide" aria-hidden="true" /> : null;
}
