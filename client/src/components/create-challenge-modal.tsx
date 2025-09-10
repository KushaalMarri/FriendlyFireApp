import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { InsertChallenge } from "@shared/schema";
import { Loader2, X } from "lucide-react";

interface CreateChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateChallengeModal({
  isOpen,
  onClose,
}: CreateChallengeModalProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    type: "numeric" | "boolean" | "photo";
    targetValue: string;
    unit: string;
    startDate: string;
    endDate: string;
    isPublic: boolean;
  }>({
    title: "",
    description: "",
    type: "numeric",
    targetValue: "",
    unit: "",
    startDate: "",
    endDate: "",
    isPublic: false,
  });

  const createChallengeMutation = useMutation({
    mutationFn: async (challenge: InsertChallenge) => {
      const res = await apiRequest("POST", "/api/challenges", challenge);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Challenge created!",
        description: "Your challenge has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      onClose();
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create challenge",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      type: "numeric",
      targetValue: "",
      unit: "",
      startDate: "",
      endDate: "",
      isPublic: false,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const challengeData: InsertChallenge = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      targetValue: formData.targetValue ? parseInt(formData.targetValue) : null,
      unit: formData.unit || null,
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
      isPublic: formData.isPublic,
    };

    createChallengeMutation.mutate(challengeData);
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glass-card rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between mb-6">
            <DialogTitle className="text-2xl font-bold font-serif">
              Create New Challenge
            </DialogTitle>
            <Button
              variant="ghost"
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-close-modal"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
          data-testid="form-create-challenge"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="title">Challenge Name</Label>
              <Input
                id="title"
                type="text"
                placeholder="e.g., 30-Day Fitness Journey"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
                data-testid="input-challenge-title"
              />
            </div>

            <div>
              <Label htmlFor="type">Challenge Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    type: value as "numeric" | "boolean" | "photo",
                  })
                }
              >
                <SelectTrigger data-testid="select-challenge-type">
                  <SelectValue placeholder="Select challenge type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="numeric">
                    Numeric (Steps, Pages, etc.)
                  </SelectItem>
                  <SelectItem value="boolean">
                    Boolean (Yes/No Daily)
                  </SelectItem>
                  <SelectItem value="photo">Photo Proof Required</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your challenge..."
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              required
              data-testid="textarea-challenge-description"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                required
                data-testid="input-start-date"
              />
            </div>

            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                required
                data-testid="input-end-date"
              />
            </div>

            <div>
              <Label htmlFor="targetValue">Target Value</Label>
              <Input
                id="targetValue"
                type="number"
                placeholder="e.g., 10000"
                value={formData.targetValue}
                onChange={(e) =>
                  setFormData({ ...formData, targetValue: e.target.value })
                }
                data-testid="input-target-value"
              />
            </div>
          </div>

          {formData.type === "numeric" && (
            <div>
              <Label htmlFor="unit">Unit (Optional)</Label>
              <Input
                id="unit"
                type="text"
                placeholder="e.g., steps, pages, minutes"
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
                data-testid="input-unit"
              />
            </div>
          )}

          <div className="flex items-center space-x-3">
            <Checkbox
              id="publicChallenge"
              checked={formData.isPublic}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isPublic: checked as boolean })
              }
              data-testid="checkbox-public-challenge"
            />
            <Label htmlFor="publicChallenge" className="text-sm">
              Make this challenge public (others can discover and join)
            </Label>
          </div>

          <div className="flex space-x-4">
            <Button
              type="button"
              variant="secondary"
              className="flex-1 bg-muted hover:bg-muted/80 text-foreground py-3 rounded-xl font-medium transition-colors"
              onClick={handleClose}
              data-testid="button-cancel-challenge"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 floating-action text-white py-3 rounded-xl font-medium"
              disabled={createChallengeMutation.isPending}
              data-testid="button-submit-challenge"
            >
              {createChallengeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Challenge"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
