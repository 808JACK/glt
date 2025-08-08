import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Crown, RefreshCw } from 'lucide-react';
import { Problem, problemService } from '@/lib/problemService';
import { useState, useEffect } from 'react';

interface ProblemPanelProps {
  problemId?: number;
  isAdmin: boolean;
  onProblemChange?: (problem: Problem) => void;
}

export const ProblemPanel = ({
  problemId = 1,
  isAdmin,
  onProblemChange
}: ProblemPanelProps) => {
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProblem = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const problem = await problemService.getProblem(id, 'python');
      if (problem) {
        setCurrentProblem(problem);
        onProblemChange?.(problem);
      } else {
        setError('Problem not found');
      }
    } catch (err) {
      setError('Failed to load problem');
      console.error('Error fetching problem:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblem(problemId);
  }, [problemId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        Loading problem...
      </div>
    );
  }

  if (error || !currentProblem) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <p className="mb-4">{error || 'No problem available'}</p>
        <Button onClick={() => fetchProblem(problemId)} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Problem Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold">{currentProblem.title}</h2>
            <Badge 
              variant="outline" 
              className={problemService.getDifficultyColor(currentProblem.difficulty)}
            >
              {currentProblem.difficulty}
            </Badge>
            <Badge variant="secondary">
              Problem #{currentProblem.id}
            </Badge>
          </div>
          
          {isAdmin && (
            <div className="flex items-center gap-1">
              <Crown className="h-4 w-4 text-warning" />
              <span className="text-xs text-muted-foreground">Admin</span>
            </div>
          )}
        </div>

        {/* Problem Navigation - Only visible to admin */}
        {isAdmin && (
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchProblem(Math.max(1, problemId - 1))}
              disabled={problemId <= 1}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Problem #{problemId}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fetchProblem(problemId)}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchProblem(problemId + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        )}
      </div>

      {/* Problem Content */}
      <div className="flex-1 p-4 overflow-y-auto space-y-6">
        {/* Description */}
        <div>
          <h3 className="font-semibold mb-2">Description</h3>
          <div className="text-sm leading-relaxed whitespace-pre-line">{currentProblem.content}</div>
        </div>

        {/* Input/Output Format */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold mb-2">Input Format</h3>
            <div className="text-sm bg-secondary/20 p-3 rounded whitespace-pre-line">
              {currentProblem.inputFormat}
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Output Format</h3>
            <div className="text-sm bg-secondary/20 p-3 rounded whitespace-pre-line">
              {currentProblem.outputFormat}
            </div>
          </div>
        </div>

        {/* Examples */}
        <div>
          <h3 className="font-semibold mb-3">Examples</h3>
          <div className="space-y-4">
            {currentProblem.examples?.map((example, index) => (
              <Card key={index} className="bg-secondary/20">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">Input:</span>
                      <code className="block mt-1 p-2 bg-background rounded text-sm font-mono">
                        {example.input}
                      </code>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">Output:</span>
                      <code className="block mt-1 p-2 bg-background rounded text-sm font-mono">
                        {example.output}
                      </code>
                    </div>
                    {example.explanation && (
                      <div>
                        <span className="text-xs font-medium text-muted-foreground">Explanation:</span>
                        <p className="text-sm mt-1">{example.explanation}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Constraints */}
        {currentProblem.constraints && (
          <div>
            <h3 className="font-semibold mb-2">Constraints</h3>
            <div className="text-sm bg-secondary/20 p-3 rounded whitespace-pre-line">
              {currentProblem.constraints}
            </div>
          </div>
        )}

        {/* Function Signature */}
        <div>
          <h3 className="font-semibold mb-2">Function Signature</h3>
          <code className="block p-3 bg-background border rounded text-sm font-mono">
            {currentProblem.methodSignature}
          </code>
        </div>
      </div>
    </div>
  );
};