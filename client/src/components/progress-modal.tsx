import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Challenge } from "@shared/schema";
import { Loader2, X, Camera, Upload } from "lucide-react";

interface ProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  challengeId?: string | null;
}

export default function ProgressModal({ isOpen, onClose, challengeId }: ProgressModalProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    challengeId: challengeId || "",
    value: "",
    notes: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: challenges = [] } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"],
  });

  const addProgressMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await fetch("/api/progress", {
        method: "POST",
        body: data,
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Progress updated!",
        description: "Your progress has been recorded successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      onClose();
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update progress",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      challengeId: "",
      value: "",
      notes: "",
    });
    setSelectedFile(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = new FormData();
    data.append("challengeId", formData.challengeId);
    data.append("value", formData.value);
    if (formData.notes) data.append("notes", formData.notes);
    if (selectedFile) data.append("photo", selectedFile);

    addProgressMutation.mutate(data);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  // Set challenge ID if provided via props
  if (challengeId && formData.challengeId !== challengeId) {
    setFormData({ ...formData, challengeId });
  }

  const selectedChallenge = challenges.find(c => c.id === formData.challengeId);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glass-card rounded-3xl p-8 w-full max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between mb-6">
            <DialogTitle className="text-2xl font-bold font-serif">Update Progress</DialogTitle>
            <Button variant="ghost" onClick={handleClose} className="text-muted-foreground hover:text-foreground transition-colors" data-testid="button-close-progress-modal">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6" data-testid="form-update-progress">
          <div>
            <Label htmlFor="challenge">Challenge</Label>
            <Select 
              value={formData.challengeId} 
              onValueChange={(value) => setFormData({ ...formData, challengeId: value })}
            >
              <SelectTrigger data-testid="select-challenge">
                <SelectValue placeholder="Select a challenge" />
              </SelectTrigger>
              <SelectContent>
                {challenges.map((challenge) => (
                  <SelectItem key={challenge.id} value={challenge.id}>
                    {challenge.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="value">
              Progress Value
              {selectedChallenge?.unit && ` (${selectedChallenge.unit})`}
            </Label>
            <Input
              id="value"
              type="number"
              placeholder="Enter your progress..."
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              required
              data-testid="input-progress-value"
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes..."
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              data-testid="textarea-progress-notes"
            />
          </div>

          <div>
            <Label htmlFor="photo">Photo Proof (Optional)</Label>
            <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:bg-accent/20 transition-colors cursor-pointer">
              <input
                id="photo"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                data-testid="input-photo-upload"
              />
              <label htmlFor="photo" className="cursor-pointer">
                {selectedFile ? (
                  <div className="space-y-2">
                    <Upload className="w-8 h-8 text-chart-2 mx-auto" />
                    <p className="text-sm font-medium">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">Click to change</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Camera className="w-12 h-12 text-muted-foreground mx-auto" />
                    <p className="text-muted-foreground">Drag and drop a photo or click to browse</p>
                    <p className="text-xs text-muted-foreground">JPG, PNG, or WebP up to 5MB</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="flex space-x-4">
            <Button 
              type="button" 
              variant="secondary"
              className="flex-1 bg-muted hover:bg-muted/80 text-foreground py-3 rounded-xl font-medium transition-colors"
              onClick={handleClose}
              data-testid="button-cancel-progress"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 floating-action text-white py-3 rounded-xl font-medium"
              disabled={addProgressMutation.isPending || !formData.challengeId || !formData.value}
              data-testid="button-submit-progress"
            >
              {addProgressMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Progress"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
