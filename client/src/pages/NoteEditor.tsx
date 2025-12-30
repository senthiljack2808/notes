import { useEffect, useState, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { useNote, useCreateNote, useUpdateNote, useDeleteNote, useNotes } from "@/hooks/use-notes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sidebar } from "@/components/Sidebar";
import { NoteList } from "@/components/NoteList";
import { 
  Trash2, 
  Star, 
  ArrowLeft,
  Loader2,
  Share2
} from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce"; // We'll implement this simple hook inline or use timer
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function NoteEditor() {
  const { id } = useParams();
  const [location, setLocation] = useLocation();
  const noteId = id ? parseInt(id) : undefined;

  // Data
  const { data: notes, isLoading: isLoadingNotes } = useNotes();
  const { data: note, isLoading: isLoadingNote } = useNote(noteId);
  
  // Mutations
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  // Local state for immediate typing feedback
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Sync local state when note loads
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setIsFavorite(note.isFavorite || false);
    } else {
      // Clear if no note selected (though usually we redirect)
      setTitle("");
      setContent("");
      setIsFavorite(false);
    }
  }, [note]);

  // Handle new note creation
  const handleNewNote = async () => {
    try {
      const newNote = await createNote.mutateAsync({
        title: "",
        content: "",
        isFavorite: false,
      });
      setLocation(`/note/${newNote.id}`);
    } catch (error) {
      console.error("Failed to create note", error);
    }
  };

  // Debounced auto-save
  const saveNote = useCallback((updates: { title?: string; content?: string; isFavorite?: boolean }) => {
    if (!noteId) return;
    updateNote.mutate({ id: noteId, ...updates });
  }, [noteId, updateNote]);

  // Simple debounce logic for title/content updates
  useEffect(() => {
    if (!noteId || !note) return;
    
    // Don't save if nothing changed
    if (title === note.title && content === note.content) return;

    const timer = setTimeout(() => {
      saveNote({ title, content });
    }, 1000);

    return () => clearTimeout(timer);
  }, [title, content, noteId, saveNote, note]);

  // Immediate toggle for favorite
  const toggleFavorite = () => {
    if (!noteId) return;
    const newState = !isFavorite;
    setIsFavorite(newState);
    saveNote({ isFavorite: newState });
  };

  const handleDelete = async () => {
    if (!noteId) return;
    if (confirm("Are you sure you want to delete this note?")) {
      await deleteNote.mutateAsync(noteId);
      setLocation("/");
    }
  };

  // Filter notes based on route (simplified for this example)
  const isFavoritesView = location === "/favorites";
  const displayedNotes = notes?.filter(n => isFavoritesView ? n.isFavorite : true) || [];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar - responsive hidden on mobile unless toggled */}
      <aside className={cn(
        "hidden md:flex flex-col h-full border-r border-border/40 bg-muted/20 transition-all duration-300 ease-in-out",
        isSidebarOpen ? "w-80" : "w-0 overflow-hidden opacity-0"
      )}>
        <Sidebar onNewNote={handleNewNote} className="w-full h-full border-none bg-transparent" />
      </aside>

      {/* Note List Panel */}
      <div className="w-full md:w-80 border-r border-border/40 flex flex-col bg-muted/10">
        <div className="p-4 border-b border-border/40 flex items-center justify-between">
          <h2 className="font-serif font-bold text-lg">
            {isFavoritesView ? "Favorites" : "Notes"}
          </h2>
          <span className="text-xs text-muted-foreground font-medium bg-muted/50 px-2 py-1 rounded-md">
            {displayedNotes.length}
          </span>
        </div>
        
        {isLoadingNotes ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <NoteList notes={displayedNotes} selectedId={noteId} />
        )}
      </div>

      {/* Editor Area */}
      <main className="flex-1 flex flex-col h-full bg-background relative z-10 shadow-2xl shadow-black/5">
        {!noteId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
            <div className="w-20 h-20 bg-muted/30 rounded-full flex items-center justify-center mb-6">
              <FileText className="w-10 h-10 text-muted-foreground/40" />
            </div>
            <h2 className="font-serif text-2xl text-foreground font-bold mb-2">Select a note to view</h2>
            <p className="text-sm max-w-xs text-center mb-8">
              Choose a note from the list on the left, or create a new one to get started.
            </p>
            <Button onClick={handleNewNote} size="lg" className="shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
              Create New Note
            </Button>
          </div>
        ) : isLoadingNote ? (
           <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Toolbar */}
            <header className="h-16 px-8 flex items-center justify-between border-b border-border/40 bg-white/50 backdrop-blur-sm sticky top-0 z-20">
              <div className="text-xs text-muted-foreground font-medium">
                Last edited {note?.createdAt && format(new Date(), "MMM d, h:mm a")}
              </div>
              
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={toggleFavorite}
                  className={cn("hover:bg-amber-50", isFavorite && "text-amber-400 hover:text-amber-500 hover:bg-amber-50")}
                >
                  <Star className={cn("w-5 h-5", isFavorite && "fill-current")} />
                </Button>
                <Button variant="ghost" size="icon" className="hover:text-destructive hover:bg-destructive/10" onClick={handleDelete}>
                  <Trash2 className="w-5 h-5" />
                </Button>
              </div>
            </header>

            {/* Editor Inputs */}
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-3xl mx-auto px-8 py-12">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note Title"
                  className="text-4xl font-serif font-bold border-none shadow-none px-0 focus-visible:ring-0 placeholder:text-muted-foreground/40 h-auto bg-transparent mb-6"
                />
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing..."
                  className="min-h-[500px] resize-none border-none shadow-none px-0 focus-visible:ring-0 text-lg leading-relaxed text-foreground/80 placeholder:text-muted-foreground/30 bg-transparent font-serif"
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// Icon helper needed again since FileText is used in empty state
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
