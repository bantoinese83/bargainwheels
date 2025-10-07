'use client';

import { useState, useCallback } from 'react';
import { Wand2, Loader2, Sparkles, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  improveCarListing,
  type ImproveCarListingInput,
  type ImproveCarListingOutput,
} from '@/ai/flows/improve-car-listing';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { toast } from '@/hooks/use-toast';
import { useDebouncedCallback } from 'use-debounce';

type ListingImprovementAssistantProps = {
  formData: ImproveCarListingInput | null;
  onApplySuggestion: (description: string) => void;
};

export function ListingImprovementAssistant({ formData, onApplySuggestion }: ListingImprovementAssistantProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ImproveCarListingOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getSuggestions = useCallback(async (data: ImproveCarListingInput) => {
      setIsLoading(true);
      setError(null);
      setResult(null);
      try {
        const response = await improveCarListing(data);
        setResult(response);
      } catch (e) {
        setError('An error occurred while getting suggestions. Please try again.');
        console.error(e);
      } finally {
        setIsLoading(false);
      }
  }, []);
  
  const debouncedGetSuggestions = useDebouncedCallback(getSuggestions, 1000);

  const handleGetSuggestions = () => {
    if (!formData) {
      setError('Please fill out the form before getting suggestions.');
      return;
    }
    debouncedGetSuggestions(formData);
  };
  
  const handleApplySuggestion = () => {
    if (result?.revisedDescription) {
      onApplySuggestion(result.revisedDescription);
      toast({
        title: 'Description Updated',
        description: 'The AI-suggested description has been applied to the form.',
      });
    }
  }

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="text-primary" />
          AI Listing Assistant
        </CardTitle>
        <CardDescription>
          Get AI-powered suggestions to make your listing more appealing to buyers. Updates in real-time.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleGetSuggestions} disabled={isLoading || !formData} className="w-full">
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          {isLoading ? 'Analyzing...' : 'Get AI Suggestions'}
        </Button>

        {error && (
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {result && (
          <div className="space-y-4 animate-in fade-in-50">
            <div>
              <h3 className="font-semibold mb-2">Suggested Improvements:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-foreground/80">
                {result.suggestedImprovements.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Revised Description:</h3>
              <p className="text-sm p-3 bg-secondary/50 rounded-md border text-foreground/90">
                {result.revisedDescription}
              </p>
            </div>
             <Button variant="outline" className="w-full" onClick={handleApplySuggestion}>
                <Copy className="mr-2 h-4 w-4" />
                Apply Description
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
