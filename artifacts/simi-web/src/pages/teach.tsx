import { useState } from "react";
import { BookOpen, Plus, Trash2, Pencil, Check, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useTeach, useSimiList, useRemoveResponse, useEditResponse } from "@/hooks/use-simi";

interface EditState {
  trigger: string;
  index: number;
  value: string;
}

export default function Teach() {
  const { toast } = useToast();
  const [trigger, setTrigger] = useState("");
  const [responses, setResponses] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditState | null>(null);

  const teachMutation = useTeach();
  const listQuery = useSimiList();
  const removeMutation = useRemoveResponse();
  const editMutation = useEditResponse();

  const handleTeach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trigger.trim() || !responses.trim()) return;
    try {
      const res = await teachMutation.mutateAsync({
        trigger: trigger.trim(),
        responses: responses.trim(),
        userID: "web-visitor",
        userName: "Web Visitor",
      });
      toast({ title: res.message });
      setTrigger("");
      setResponses("");
    } catch {
      toast({ title: "Error হয়েছে!", variant: "destructive" });
    }
  };

  const handleRemove = async (triggerName: string, index: number) => {
    try {
      const res = await removeMutation.mutateAsync({ trigger: triggerName, index });
      toast({ title: res.message });
    } catch {
      toast({ title: "Remove করতে পারিনি", variant: "destructive" });
    }
  };

  const handleEdit = async () => {
    if (!editState || !editState.value.trim()) return;
    try {
      const res = await editMutation.mutateAsync({
        trigger: editState.trigger,
        index: editState.index,
        newResponse: editState.value.trim(),
      });
      toast({ title: res.message });
      setEditState(null);
    } catch {
      toast({ title: "Edit করতে পারিনি", variant: "destructive" });
    }
  };

  // Parse the message string from the list API into structured data
  const parseListMessage = (message: string): Array<{ trigger: string; count: number }> => {
    const lines = message.split("\n").filter(Boolean);
    const entries: Array<{ trigger: string; count: number }> = [];
    for (const line of lines) {
      const match = line.match(/^\d+\.\s+"(.+)"\s+—\s+(\d+)/);
      if (match) {
        entries.push({ trigger: match[1], count: parseInt(match[2], 10) });
      }
    }
    return entries;
  };

  const [triggerReplies, setTriggerReplies] = useState<Record<string, string[]>>({});

  const loadReplies = async (trig: string) => {
    if (expanded === trig) {
      setExpanded(null);
      return;
    }
    setExpanded(trig);
    try {
      const res = await fetch(`/api/simi/list?trigger=${encodeURIComponent(trig)}`);
      const data = await res.json() as { message: string };
      // Parse replies from message
      const lines = data.message.split("\n").filter(Boolean).slice(1);
      const replies = lines.map((l: string) => {
        const m = l.match(/^\d+\.\s+(.+)/);
        return m ? m[1] : l;
      });
      setTriggerReplies((prev) => ({ ...prev, [trig]: replies }));
    } catch {
      // ignore
    }
  };

  const listMessage = listQuery.data?.message ?? "";
  const isEmptyList = listMessage.includes("কিছু শেখানো হয়নি") || listMessage.includes("এখনো");
  const listEntries = isEmptyList ? [] : parseListMessage(listMessage);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-10">
      {/* Teach Form */}
      <div className="rounded-2xl border border-border bg-card shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <BookOpen className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Bot কে শেখাও</h1>
            <p className="text-sm text-muted-foreground">নতুন question-answer pair যোগ করো</p>
          </div>
        </div>

        <form onSubmit={handleTeach} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="input-trigger">
              Question / Trigger
            </label>
            <Input
              id="input-trigger"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              placeholder="তুমি কে, আমি কে, ভালোবাসো কি..."
              className="rounded-xl"
              data-testid="input-trigger"
            />
            <p className="text-xs text-muted-foreground">কোন কথা বললে bot respond করবে</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="input-responses">
              Replies (comma দিয়ে আলাদা করো)
            </label>
            <Textarea
              id="input-responses"
              value={responses}
              onChange={(e) => setResponses(e.target.value)}
              placeholder="আমি Beby Bot 💕, আমি তোমার বন্ধু, I love you baby..."
              rows={3}
              className="rounded-xl resize-none"
              data-testid="input-responses"
            />
            <p className="text-xs text-muted-foreground">Comma দিয়ে multiple replies দিলে bot randomly একটা বলবে</p>
          </div>

          <Button
            type="submit"
            className="w-full rounded-xl gap-2 shadow-md shadow-primary/20"
            disabled={teachMutation.isPending || !trigger.trim() || !responses.trim()}
            data-testid="button-teach"
          >
            <Plus className="h-4 w-4" />
            {teachMutation.isPending ? "শেখাচ্ছি..." : "Teach করো"}
          </Button>
        </form>
      </div>

      {/* Current list */}
      <div>
        <h2 className="text-xl font-bold mb-4">Taught Responses</h2>

        {listQuery.isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {!listQuery.isLoading && isEmptyList && (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
            <BookOpen className="h-8 w-8 mx-auto mb-3 opacity-40" />
            <p>এখনো কিছু শেখানো হয়নি। উপরের form দিয়ে শুরু করো!</p>
          </div>
        )}

        {!listQuery.isLoading && listEntries.length > 0 && (
          <div className="space-y-2">
            {listEntries.map((entry, i) => (
              <div
                key={i}
                className="rounded-xl border border-border bg-card overflow-hidden"
                data-testid={`trigger-entry-${i}`}
              >
                <button
                  onClick={() => loadReplies(entry.trigger)}
                  className="flex w-full items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors text-left"
                  data-testid={`toggle-trigger-${i}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-muted-foreground w-6 text-right">{i + 1}.</span>
                    <span className="font-semibold">"{entry.trigger}"</span>
                    <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                      {entry.count} replies
                    </span>
                  </div>
                  {expanded === entry.trigger ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {expanded === entry.trigger && (
                  <div className="px-4 pb-4 pt-1 border-t border-border bg-muted/10 space-y-2">
                    {triggerReplies[entry.trigger]?.map((reply, ri) => (
                      <div key={ri} className="flex items-center gap-2 group">
                        <span className="text-xs text-muted-foreground w-6 text-right shrink-0">{ri + 1}.</span>
                        {editState?.trigger === entry.trigger && editState.index === ri + 1 ? (
                          <>
                            <Input
                              value={editState.value}
                              onChange={(e) => setEditState({ ...editState, value: e.target.value })}
                              className="flex-1 h-8 text-sm rounded-lg"
                              autoFocus
                              data-testid={`input-edit-${ri}`}
                            />
                            <Button
                              size="icon"
                              className="h-8 w-8 rounded-lg shrink-0"
                              onClick={handleEdit}
                              disabled={editMutation.isPending}
                              data-testid={`button-confirm-edit-${ri}`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 rounded-lg shrink-0"
                              onClick={() => setEditState(null)}
                              data-testid={`button-cancel-edit-${ri}`}
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <span className="flex-1 text-sm py-1">{reply}</span>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-lg text-muted-foreground hover:text-primary"
                                onClick={() => setEditState({ trigger: entry.trigger, index: ri + 1, value: reply })}
                                data-testid={`button-edit-${i}-${ri}`}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-lg text-muted-foreground hover:text-destructive"
                                onClick={() => handleRemove(entry.trigger, ri + 1)}
                                disabled={removeMutation.isPending}
                                data-testid={`button-remove-${i}-${ri}`}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    )) ?? (
                      <div className="text-sm text-muted-foreground py-2">Loading replies...</div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
