
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquareQuote, Annoyed, ShieldAlert, X } from 'lucide-react';

export type FeedbackReason = 'Incorrect root cause' | 'Fix not applicable' | 'Risk too high' | 'Other' | 'Skipped';

const feedbackOptions: { value: FeedbackReason, label: string, icon: React.ReactNode }[] = [
  { value: 'Incorrect root cause', label: 'Incorrect root cause', icon: <MessageSquareQuote className="h-4 w-4" /> },
  { value: 'Fix not applicable', label: 'Fix not applicable', icon: <Annoyed className="h-4 w-4" /> },
  { value: 'Risk too high', label: 'Risk too high', icon: <ShieldAlert className="h-4 w-4" /> },
  { value: 'Other', label: 'Other...', icon: <X className="h-4 w-4" /> },
];

interface FeedbackPromptProps {
  onSubmit: (reason: FeedbackReason, comment?: string) => void;
  onSkip: () => void;
}

export function FeedbackPrompt({ onSubmit, onSkip }: FeedbackPromptProps) {
  const [selectedReason, setSelectedReason] = useState<FeedbackReason | null>(null);
  const [otherComment, setOtherComment] = useState('');

  const handleReasonChange = (value: string) => {
    setSelectedReason(value as FeedbackReason);
  };

  const handleSubmit = () => {
    if (selectedReason) {
      onSubmit(selectedReason, selectedReason === 'Other' ? otherComment : undefined);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-background shadow-sm space-y-4 animate-in fade-in-50">
      <p className="text-sm font-semibold">Please tell us why this fix was denied:</p>
      
      <RadioGroup onValueChange={handleReasonChange} className="grid grid-cols-2 gap-2">
        {feedbackOptions.map(option => (
          <Label 
            key={option.value}
            htmlFor={option.value}
            className={`flex items-center gap-2 p-2 rounded-md border text-sm cursor-pointer transition-colors ${selectedReason === option.value ? 'bg-accent text-accent-foreground border-transparent' : 'hover:bg-accent/50'}`}
          >
            <RadioGroupItem value={option.value} id={option.value} />
            {option.icon}
            {option.label}
          </Label>
        ))}
      </RadioGroup>

      {selectedReason === 'Other' && (
        <div className="space-y-2 animate-in fade-in-50">
            <Label htmlFor="other-comment" className="text-xs">Optional: Please specify</Label>
            <Textarea
                id="other-comment"
                placeholder="Your reason here..."
                value={otherComment}
                onChange={e => setOtherComment(e.target.value)}
                className="min-h-[60px]"
            />
        </div>
      )}

      <div className="flex gap-2">
        <Button onClick={handleSubmit} disabled={!selectedReason} className="flex-1">
          Submit Feedback
        </Button>
        <Button variant="ghost" onClick={onSkip} className="flex-1">
          Skip
        </Button>
      </div>
    </div>
  );
}
