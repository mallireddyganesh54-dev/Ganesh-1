import React, { useState, useEffect } from "react";
import { Plus, Film, Users, Calendar, Trash2, ChevronRight, Loader2, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Project } from "./types";
import { generateScreenplay, generateCharacters, generateProductionPlan } from "./services/gemini";

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchProjects = async () => {
    const res = await fetch("/api/projects");
    const data = await res.json();
    setProjects(data);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const handleCreateProject = async (title: string, idea: string) => {
    setIsLoading(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, idea }),
    });
    const newProject = await res.json();
    setProjects([newProject, ...projects]);
    setSelectedProjectId(newProject.id);
    setIsNewProjectModalOpen(false);
    setIsLoading(false);
  };

  const handleDeleteProject = async (id: number) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    await fetch("/api/projects/" + id, { method: "DELETE" });
    setProjects(projects.filter((p) => p.id !== id));
    if (selectedProjectId === id) setSelectedProjectId(null);
  };

  const handleUpdateProject = async (id: number, updates: Partial<Project>) => {
    const res = await fetch("/api/projects/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const updated = await res.json();
    setProjects(projects.map((p) => (p.id === id ? updated : p)));
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans">
      {/* Header */}
      <header className="border-b border-[#141414] p-6 flex justify-between items-center bg-white/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#141414] text-white flex items-center justify-center rounded-sm font-serif italic text-xl">S</div>
          <h1 className="text-2xl font-serif italic tracking-tight">Scriptoria</h1>
        </div>
        <button
          onClick={() => setIsNewProjectModalOpen(true)}
          className="flex items-center gap-2 bg-[#141414] text-white px-4 py-2 rounded-sm hover:bg-opacity-90 transition-all text-sm uppercase tracking-widest font-medium"
        >
          <Plus size={16} /> New Project
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar / Project List */}
        <div className={`lg:col-span-4 space-y-4 ${selectedProjectId ? 'hidden lg:block' : 'block'}`}>
          <h2 className="text-xs uppercase tracking-[0.2em] opacity-50 font-bold mb-6">Active Productions</h2>
          <div className="space-y-2">
            {projects.length === 0 && (
              <div className="p-8 border border-dashed border-[#141414]/20 rounded-lg text-center opacity-50 italic">
                No projects yet. Start your first production.
              </div>
            )}
            {projects.map((project) => (
              <motion.div
                layout
                key={project.id}
                onClick={() => setSelectedProjectId(project.id)}
                className={`group p-4 border border-[#141414] cursor-pointer transition-all relative overflow-hidden ${
                  selectedProjectId === project.id ? "bg-[#141414] text-white" : "bg-white hover:bg-[#141414]/5"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-serif italic text-lg">{project.title}</h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProject(project.id);
                    }}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-500 ${selectedProjectId === project.id ? 'text-white/50 hover:text-white' : ''}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className={`text-xs line-clamp-2 opacity-70 ${selectedProjectId === project.id ? 'text-white/70' : ''}`}>
                  {project.idea}
                </p>
                <div className="mt-4 flex gap-3 opacity-40">
                  <Film size={12} className={project.screenplay ? "text-emerald-500 opacity-100" : ""} />
                  <Users size={12} className={project.characters ? "text-emerald-500 opacity-100" : ""} />
                  <Calendar size={12} className={project.productionPlan ? "text-emerald-500 opacity-100" : ""} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Main Content / Project Detail */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {selectedProject ? (
              <motion.div
                key={selectedProject.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white border border-[#141414] min-h-[70vh] flex flex-col"
              >
                <div className="p-8 border-b border-[#141414] flex justify-between items-center">
                  <div>
                    <button 
                      onClick={() => setSelectedProjectId(null)}
                      className="lg:hidden flex items-center gap-1 text-xs uppercase tracking-widest opacity-50 mb-4 hover:opacity-100"
                    >
                      <ArrowLeft size={12} /> Back
                    </button>
                    <h2 className="text-4xl font-serif italic mb-2">{selectedProject.title}</h2>
                    <p className="text-sm opacity-60 max-w-xl">{selectedProject.idea}</p>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#141414]">
                  {/* Screenplay Section */}
                  <Section
                    title="Screenplay"
                    icon={<Film size={18} />}
                    content={selectedProject.screenplay}
                    onGenerate={async () => {
                      const text = await generateScreenplay(selectedProject.title, selectedProject.idea);
                      handleUpdateProject(selectedProject.id, { screenplay: text });
                    }}
                  />
                  {/* Characters Section */}
                  <Section
                    title="Characters"
                    icon={<Users size={18} />}
                    content={selectedProject.characters}
                    onGenerate={async () => {
                      const text = await generateCharacters(selectedProject.title, selectedProject.idea);
                      handleUpdateProject(selectedProject.id, { characters: text });
                    }}
                  />
                  {/* Production Plan Section */}
                  <Section
                    title="Production"
                    icon={<Calendar size={18} />}
                    content={selectedProject.productionPlan}
                    onGenerate={async () => {
                      const text = await generateProductionPlan(selectedProject.title, selectedProject.idea);
                      handleUpdateProject(selectedProject.id, { productionPlan: text });
                    }}
                  />
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-30 border border-[#141414] border-dashed rounded-lg min-h-[60vh]">
                <Film size={48} className="mb-4" />
                <p className="text-xl font-serif italic">Select a production to begin pre-production</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* New Project Modal */}
      <AnimatePresence>
        {isNewProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewProjectModalOpen(false)}
              className="absolute inset-0 bg-[#141414]/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white border border-[#141414] w-full max-w-lg p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-serif italic mb-6">Initialize New Production</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleCreateProject(formData.get("title") as string, formData.get("idea") as string);
                }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold mb-2 opacity-50">Production Title</label>
                  <input
                    required
                    name="title"
                    placeholder="e.g. The Last Horizon"
                    className="w-full p-3 border border-[#141414] focus:outline-none focus:ring-1 focus:ring-[#141414] font-serif italic text-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold mb-2 opacity-50">Core Concept / Logline</label>
                  <textarea
                    required
                    name="idea"
                    rows={4}
                    placeholder="Describe your film idea in a few sentences..."
                    className="w-full p-3 border border-[#141414] focus:outline-none focus:ring-1 focus:ring-[#141414] resize-none"
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsNewProjectModalOpen(false)}
                    className="flex-1 px-4 py-3 border border-[#141414] text-xs uppercase tracking-widest font-bold hover:bg-[#141414]/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={isLoading}
                    type="submit"
                    className="flex-1 px-4 py-3 bg-[#141414] text-white text-xs uppercase tracking-widest font-bold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    {isLoading ? <Loader2 className="animate-spin" size={16} /> : "Begin Production"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ title, icon, content, onGenerate }: { title: string; icon: React.ReactNode; content?: string; onGenerate: () => Promise<void> }) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await onGenerate();
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-[#141414] flex items-center justify-between bg-[#141414]/5">
        <div className="flex items-center gap-2">
          <span className="opacity-50">{icon}</span>
          <h3 className="text-xs uppercase tracking-widest font-bold">{title}</h3>
        </div>
        {!content && !isGenerating && (
          <button
            onClick={handleGenerate}
            className="text-[10px] uppercase tracking-widest font-bold bg-[#141414] text-white px-2 py-1 rounded-sm hover:opacity-80 transition-all"
          >
            Generate
          </button>
        )}
      </div>
      <div className="flex-1 p-6 overflow-y-auto max-h-[60vh] relative">
        {isGenerating ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
            <Loader2 className="animate-spin mb-2" size={24} />
            <p className="text-[10px] uppercase tracking-widest font-bold animate-pulse">AI is crafting your {title.toLowerCase()}...</p>
          </div>
        ) : content ? (
          <div className="prose prose-sm max-w-none whitespace-pre-wrap font-mono text-[13px] leading-relaxed opacity-80">
            {content}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-20 italic text-sm">
            <p>No {title.toLowerCase()} generated yet.</p>
          </div>
        )}
      </div>
      {content && !isGenerating && (
        <div className="p-4 border-t border-[#141414] flex justify-end">
          <button
            onClick={handleGenerate}
            className="text-[10px] uppercase tracking-widest font-bold opacity-30 hover:opacity-100 transition-all"
          >
            Regenerate
          </button>
        </div>
      )}
    </div>
  );
}
