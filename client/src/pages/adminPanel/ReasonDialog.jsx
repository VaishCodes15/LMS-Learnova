import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export const MIN_NOTE = 10; // same rule as the server

// Reusable dialog: admin MUST write a reason (and pick one from a list when `reasons` is given).
// Used for: reject instructor, reject / take down course, block user, unblock user.
const ReasonDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Confirm",
  destructive = true,
  reasons, // optional { key: label }
  noteLabel = "Reason (the user will see this)",
  notePlaceholder = "Explain clearly what was wrong...",
  noteRequired = true,
  loading = false,
  onConfirm,
}) => {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  // fresh form every time the dialog opens
  useEffect(() => {
    if (open) {
      setReason("");
      setNote("");
    }
  }, [open]);

  const noteOk = !noteRequired || note.trim().length >= MIN_NOTE;
  const reasonOk = !reasons || Boolean(reason);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className="space-y-4 py-1">
          {reasons && (
            <div className="space-y-1.5">
              <Label htmlFor="reason-select">Reason</Label>
              <select
                id="reason-select"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">Select a reason...</option>
                {Object.entries(reasons).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="reason-note">{noteLabel}</Label>
            <textarea
              id="reason-note"
              rows={4}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={notePlaceholder}
              className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <p className="text-right text-xs text-muted-foreground">
              {note.trim().length}/500{noteRequired ? ` · minimum ${MIN_NOTE}` : " · optional"}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            className={destructive ? "bg-destructive text-white hover:bg-destructive/90" : ""}
            disabled={!noteOk || !reasonOk || loading}
            onClick={() => onConfirm({ reason, note: note.trim() })}
          >
            {loading && <Loader2 className="animate-spin" />} {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReasonDialog;
