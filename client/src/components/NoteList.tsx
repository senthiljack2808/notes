import { Link } from "wouter";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Note } from "@shared/schema";
import { Star } from "lucide-react";

interface NoteListProps {
  notes: Note[];
  selectedId?: number;
}

export function NoteList({ notes, selectedId }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground animate-in fade-in duration-500">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
          <FileText className="w-6 h-6 text-muted-foreground/50" />
        </div>
        <p className="text-sm font-medium">No notes found</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-3">
      {notes.map((note) => (
        <Link key={note.id} href={`/note/${note.id}`}>
          <div
            className={cn(
              "group relative p-4 rounded-xl border transition-all duration-200 cursor-pointer",
              selectedId === note.id
                ? "bg-white border-primary/50 shadow-md ring-1 ring-primary/20 z-10"
                : "bg-white/50 border-transparent hover:bg-white hover:border-border/60 hover:shadow-sm"
            )}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className={cn(
                "font-serif font-semibold truncate pr-4 text-base",
                selectedId === note.id ? "text-primary" : "text-foreground"
              )}>
                {note.title || "Untitled Note"}
              </h3>
              {note.isFavorite && (
                <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0 mt-1.5" />
              )}
            </div>
            
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed h-8 mb-3">
              {note.content || "No additional text"}
            </p>
            
            <div className="flex items-center justify-between text-[10px] text-muted-foreground/70 uppercase tracking-wider font-medium">
              <span>
                {note.createdAt && format(new Date(note.createdAt), "MMM d, yyyy")}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

// Helper needed for empty state icon
function FileText(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}
