import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, Trophy, Clock, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const CreateContest = () => {
  const [contestName, setContestName] = useState('');
  const [duration, setDuration] = useState('');
  const [startTime, setStartTime] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  // Mock problem categories with contest-specific data
  const categories = [
    { id: 'beginner', name: 'Beginner Contest', problems: 3, difficulty: 'Easy', time: '60 minutes' },
    { id: 'intermediate', name: 'Intermediate Challenge', problems: 4, difficulty: 'Easy-Medium', time: '90 minutes' },
    { id: 'advanced', name: 'Advanced Competition', problems: 5, difficulty: 'Medium-Hard', time: '120 minutes' },
    { id: 'expert', name: 'Expert Championship', problems: 6, difficulty: 'Hard', time: '180 minutes' },
    { id: 'algorithms', name: 'Algorithm Sprint', problems: 4, difficulty: 'Mixed', time: '75 minutes' },
    { id: 'data-structures', name: 'Data Structure Battle', problems: 5, difficulty: 'Medium', time: '100 minutes' }
  ];

  const handleCreateContest = () => {
    if (!contestName.trim() || !duration || !startTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in all contest details",
        variant: "destructive"
      });
      return;
    }

    // Generate random contest code
    const contestCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    toast({
      title: "Contest Created!",
      description: `Contest code: ${contestCode}`,
    });

    // Navigate to problem selection for contest
    navigate(`/select-problems/${contestCode}`, { 
      state: { 
        contestName, 
        duration, 
        startTime, 
        isContest: true 
      } 
    });
  };

  const handleQuickContest = (categoryId: string) => {
    const selectedCategory = categories.find(cat => cat.id === categoryId);
    const contestCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    navigate(`/select-problems/${contestCode}`, { 
      state: { 
        contestName: selectedCategory?.name || 'Quick Contest',
        duration: selectedCategory?.time.split(' ')[0],
        startTime: 'immediate',
        selectedCategory: categoryId,
        isContest: true
      } 
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/')}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-warning/10 rounded-lg">
                <Trophy className="h-5 w-5 text-warning" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Create Coding Contest</h1>
                <p className="text-sm text-muted-foreground">Host a competitive coding competition</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Contest Setup */}
          <Card className="bg-gradient-card border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-warning" />
                Contest Configuration
              </CardTitle>
              <CardDescription>
                Set up your competitive coding contest with timing and rules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="contestName">Contest Name</Label>
                  <Input
                    id="contestName"
                    placeholder="e.g., Weekly Algorithm Challenge"
                    value={contestName}
                    onChange={(e) => setContestName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Select onValueChange={setDuration}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="90">1.5 hours</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                      <SelectItem value="180">3 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Select onValueChange={setStartTime}>
                    <SelectTrigger>
                      <SelectValue placeholder="When to start" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5min">In 5 minutes</SelectItem>
                      <SelectItem value="15min">In 15 minutes</SelectItem>
                      <SelectItem value="30min">In 30 minutes</SelectItem>
                      <SelectItem value="1hour">In 1 hour</SelectItem>
                      <SelectItem value="2hour">In 2 hours</SelectItem>
                      <SelectItem value="tomorrow">Tomorrow</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Contest Features</Label>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Live Leaderboard</Badge>
                    <Badge variant="secondary">Real-time Scoring</Badge>
                    <Badge variant="secondary">Individual Workspaces</Badge>
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleCreateContest}
                className="w-full bg-warning hover:bg-warning/90 text-warning-foreground"
                disabled={!contestName.trim() || !duration || !startTime}
              >
                Create Contest & Select Problems
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          {/* Quick Contest Templates */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Quick Contest Templates</h2>
              <p className="text-muted-foreground">
                Start a pre-configured contest instantly
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {categories.map((category) => (
                <Card 
                  key={category.id}
                  className="bg-card/50 border-border/50 hover:bg-card/80 hover:shadow-glow transition-all duration-300 cursor-pointer group"
                  onClick={() => handleQuickContest(category.id)}
                >
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <h3 className="font-semibold text-lg group-hover:text-warning transition-colors">
                          {category.name}
                        </h3>
                        <Trophy className="h-5 w-5 text-warning" />
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            Problems
                          </span>
                          <Badge variant="outline">{category.problems}</Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Duration
                          </span>
                          <span className="text-foreground font-medium">{category.time}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Difficulty</span>
                          <Badge 
                            variant={
                              category.difficulty === 'Easy' ? 'secondary' :
                              category.difficulty === 'Hard' ? 'destructive' : 'default'
                            }
                          >
                            {category.difficulty}
                          </Badge>
                        </div>
                      </div>

                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full border-warning/30 hover:bg-warning/10"
                      >
                        Start Contest
                        <ArrowRight className="ml-2 h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Contest Rules */}
          <Card className="bg-muted/20 border-border/50">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-warning" />
                Contest Rules & Scoring
              </h3>
              <div className="grid md:grid-cols-2 gap-6 text-sm">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-foreground">Individual Competition</h4>
                    <p className="text-muted-foreground">Each participant codes separately</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Real-time Scoring</h4>
                    <p className="text-muted-foreground">Points based on correctness & time</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-foreground">Live Leaderboard</h4>
                    <p className="text-muted-foreground">Updated every minute during contest</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Final Rankings</h4>
                    <p className="text-muted-foreground">Detailed results after contest ends</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
};

export default CreateContest;