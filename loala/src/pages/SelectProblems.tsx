import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, ArrowRight, Code, Trophy, Clock, Target, Filter, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { problemService, Topic, ProblemListItem } from '@/lib/problemService';
import ProblemSelector from '@/components/contest/ProblemSelector';

// Configuration constants
const CONTEST_CONFIG = {
  MAX_PROBLEMS: 5,
  AUTO_SELECT_FIRST_TOPIC: true,
} as const;

interface Problem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  description: string;
  estimatedTime: number;
  acceptanceRate: number;
}

const SelectProblems = () => {
  const { roomCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [selectedProblems, setSelectedProblems] = useState<string[]>([]);
  const [selectedContestProblems, setSelectedContestProblems] = useState<number[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  // Contest-specific state
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const [contestProblems, setContestProblems] = useState<ProblemListItem[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [loadingContestProblems, setLoadingContestProblems] = useState(false);
  
  const { roomName, contestName, isContest, selectedCategory } = location.state || {};

  // Mock problems data organized by category
  const allProblems: Problem[] = [
    // Arrays
    {
      id: 'two-sum',
      title: 'Two Sum',
      difficulty: 'Easy',
      category: 'arrays',
      description: 'Find two numbers in an array that add up to a target sum',
      estimatedTime: 15,
      acceptanceRate: 89
    },
    {
      id: 'maximum-subarray',
      title: 'Maximum Subarray',
      difficulty: 'Medium',
      category: 'arrays',
      description: 'Find the contiguous subarray with the largest sum',
      estimatedTime: 25,
      acceptanceRate: 63
    },
    {
      id: 'merge-intervals',
      title: 'Merge Intervals',
      difficulty: 'Medium',
      category: 'arrays',
      description: 'Merge all overlapping intervals in a collection',
      estimatedTime: 25,
      acceptanceRate: 58
    },
    {
      id: 'trapping-rain-water',
      title: 'Trapping Rain Water',
      difficulty: 'Hard',
      category: 'arrays',
      description: 'Calculate how much water can be trapped after raining',
      estimatedTime: 35,
      acceptanceRate: 42
    },
    
    // Strings
    {
      id: 'valid-parentheses',
      title: 'Valid Parentheses',
      difficulty: 'Easy',
      category: 'strings',
      description: 'Check if string of brackets is properly balanced',
      estimatedTime: 15,
      acceptanceRate: 82
    },
    {
      id: 'longest-palindrome',
      title: 'Longest Palindromic Substring',
      difficulty: 'Medium',
      category: 'strings',
      description: 'Find the longest palindromic substring in a string',
      estimatedTime: 30,
      acceptanceRate: 45
    },
    {
      id: 'valid-anagram',
      title: 'Valid Anagram',
      difficulty: 'Easy',
      category: 'strings',
      description: 'Check if two strings are anagrams of each other',
      estimatedTime: 10,
      acceptanceRate: 91
    },
    
    // Linked Lists
    {
      id: 'reverse-linked-list',
      title: 'Reverse Linked List',
      difficulty: 'Easy',
      category: 'linked-list',
      description: 'Reverse a singly linked list iteratively or recursively',
      estimatedTime: 20,
      acceptanceRate: 76
    },
    {
      id: 'merge-two-sorted-lists',
      title: 'Merge Two Sorted Lists',
      difficulty: 'Easy',
      category: 'linked-list',
      description: 'Merge two sorted linked lists into one sorted list',
      estimatedTime: 20,
      acceptanceRate: 68
    },
    {
      id: 'linked-list-cycle',
      title: 'Linked List Cycle',
      difficulty: 'Easy',
      category: 'linked-list',
      description: 'Detect if a linked list has a cycle using Floyd\'s algorithm',
      estimatedTime: 25,
      acceptanceRate: 55
    },
    
    // Trees
    {
      id: 'binary-tree-inorder',
      title: 'Binary Tree Inorder Traversal',
      difficulty: 'Medium',
      category: 'trees',
      description: 'Traverse binary tree in inorder (left, root, right)',
      estimatedTime: 20,
      acceptanceRate: 71
    },
    {
      id: 'maximum-depth-binary-tree',
      title: 'Maximum Depth of Binary Tree',
      difficulty: 'Easy',
      category: 'trees',
      description: 'Find the maximum depth of a binary tree',
      estimatedTime: 15,
      acceptanceRate: 85
    },
    {
      id: 'validate-bst',
      title: 'Validate Binary Search Tree',
      difficulty: 'Medium',
      category: 'trees',
      description: 'Check if a binary tree is a valid binary search tree',
      estimatedTime: 25,
      acceptanceRate: 52
    },
    
    // Graphs
    {
      id: 'word-ladder',
      title: 'Word Ladder',
      difficulty: 'Hard',
      category: 'graphs',
      description: 'Find shortest transformation sequence from start to end word',
      estimatedTime: 45,
      acceptanceRate: 34
    },
    {
      id: 'number-of-islands',
      title: 'Number of Islands',
      difficulty: 'Medium',
      category: 'graphs',
      description: 'Count the number of islands in a 2D grid',
      estimatedTime: 30,
      acceptanceRate: 61
    },
    
    // Dynamic Programming
    {
      id: 'climbing-stairs',
      title: 'Climbing Stairs',
      difficulty: 'Easy',
      category: 'dynamic-programming',
      description: 'Find number of ways to climb n stairs taking 1 or 2 steps',
      estimatedTime: 15,
      acceptanceRate: 78
    },
    {
      id: 'house-robber',
      title: 'House Robber',
      difficulty: 'Medium',
      category: 'dynamic-programming',
      description: 'Rob houses without alerting police (no adjacent houses)',
      estimatedTime: 25,
      acceptanceRate: 64
    },
    {
      id: 'coin-change',
      title: 'Coin Change',
      difficulty: 'Medium',
      category: 'dynamic-programming',
      description: 'Find minimum coins needed to make up a given amount',
      estimatedTime: 30,
      acceptanceRate: 48
    }
  ];

  // Get unique categories
  const categories = ['all', ...Array.from(new Set(allProblems.map(p => p.category)))];
  
  // Filter problems based on active category
  const filteredProblems = activeCategory === 'all' 
    ? allProblems 
    : allProblems.filter(p => p.category === activeCategory);

  // Group problems by category for display
  const problemsByCategory = categories.reduce((acc, category) => {
    if (category === 'all') return acc;
    acc[category] = allProblems.filter(p => p.category === category);
    return acc;
  }, {} as Record<string, Problem[]>);

  useEffect(() => {
    // If a specific category was pre-selected, set it as active
    if (selectedCategory && categories.includes(selectedCategory)) {
      setActiveCategory(selectedCategory);
    }
  }, [selectedCategory]);

  // Load topics for contest
  useEffect(() => {
    if (isContest) {
      const loadTopics = async () => {
        setLoadingTopics(true);
        try {
          const topicList = await problemService.getAllTopics();
          setTopics(topicList);
          
          // Auto-select first topic if available
          if (CONTEST_CONFIG.AUTO_SELECT_FIRST_TOPIC && topicList.length > 0) {
            setSelectedTopic(topicList[0].topicId);
          }
        } catch (error) {
          toast({
            title: "Error",
            description: "Failed to load topics",
            variant: "destructive"
          });
        } finally {
          setLoadingTopics(false);
        }
      };

      loadTopics();
    }
  }, [isContest, toast]);

  // Load contest problems when topic changes
  useEffect(() => {
    if (isContest && selectedTopic) {
      const loadContestProblems = async () => {
        setLoadingContestProblems(true);
        try {
          const problemList = await problemService.getProblemsByTopic(selectedTopic);
          setContestProblems(problemList);
        } catch (error) {
          toast({
            title: "Error",
            description: "Failed to load problems",
            variant: "destructive"
          });
        } finally {
          setLoadingContestProblems(false);
        }
      };

      loadContestProblems();
    }
  }, [selectedTopic, isContest, toast]);

  const handleProblemToggle = (problemId: string) => {
    setSelectedProblems(prev => 
      prev.includes(problemId)
        ? prev.filter(id => id !== problemId)
        : [...prev, problemId]
    );
  };

  const handleContestProblemToggle = (problemId: number, checked: boolean) => {
    if (checked) {
      if (selectedContestProblems.length >= CONTEST_CONFIG.MAX_PROBLEMS) {
        toast({
          title: "Maximum problems reached",
          description: `You can select up to ${CONTEST_CONFIG.MAX_PROBLEMS} problems`,
          variant: "destructive"
        });
        return;
      }
      setSelectedContestProblems(prev => [...prev, problemId]);
    } else {
      setSelectedContestProblems(prev => prev.filter(id => id !== problemId));
    }
  };

  const handleSelectAllInCategory = (category: string) => {
    const categoryProblems = category === 'all' ? allProblems : allProblems.filter(p => p.category === category);
    const categoryProblemIds = categoryProblems.map(p => p.id);
    const allSelected = categoryProblemIds.every(id => selectedProblems.includes(id));
    
    if (allSelected) {
      // Deselect all in category
      setSelectedProblems(prev => prev.filter(id => !categoryProblemIds.includes(id)));
    } else {
      // Select all in category
      setSelectedProblems(prev => [...new Set([...prev, ...categoryProblemIds])]);
    }
  };

  const handleStartSession = () => {
    if (isContest) {
      // Contest: Check real problems selected
      if (selectedContestProblems.length === 0) {
        toast({
          title: "No Problems Selected",
          description: "Please select at least one problem to continue",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Contest Starting!",
        description: `${selectedContestProblems.length} problems selected`,
      });

      // Navigate to contest room with real problem IDs
      navigate(`/room/${roomCode}`, {
        state: {
          roomName: roomName || contestName,
          isContest,
          selectedContestProblems,
          contestProblemId: selectedContestProblems[0] // Start with first problem
        }
      });
    } else {
      // Regular room: Check mock problems selected
      if (selectedProblems.length === 0) {
        toast({
          title: "No Problems Selected",
          description: "Please select at least one problem to continue",
          variant: "destructive"
        });
        return;
      }

      const selectedProblemDetails = allProblems.filter(p => selectedProblems.includes(p.id));
      const totalEstimatedTime = selectedProblemDetails.reduce((sum, p) => sum + p.estimatedTime, 0);

      toast({
        title: "Room Starting!",
        description: `${selectedProblems.length} problems selected (${totalEstimatedTime} min estimated)`,
      });

      // Navigate to regular room with mock problems
      navigate(`/room/${roomCode}`, {
        state: {
          roomName: roomName || contestName,
          isContest,
          selectedProblems: selectedProblemDetails
        }
      });
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-success/20 text-success border-success/30';
      case 'Medium': return 'bg-warning/20 text-warning border-warning/30';
      case 'Hard': return 'bg-destructive/20 text-destructive border-destructive/30';
      default: return 'bg-secondary/20 text-secondary-foreground border-secondary/30';
    }
  };

  const getCategoryDisplayName = (category: string) => {
    return category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const totalEstimatedTime = allProblems
    .filter(p => selectedProblems.includes(p.id))
    .reduce((sum, p) => sum + p.estimatedTime, 0);

  const selectedByCategory = categories.reduce((acc, category) => {
    if (category === 'all') return acc;
    const categoryProblems = allProblems.filter(p => p.category === category);
    const selectedInCategory = categoryProblems.filter(p => selectedProblems.includes(p.id)).length;
    acc[category] = { selected: selectedInCategory, total: categoryProblems.length };
    return acc;
  }, {} as Record<string, { selected: number; total: number }>);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                onClick={() => navigate(isContest ? '/create-contest' : '/create-room')}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isContest ? 'bg-warning/10' : 'bg-primary/10'}`}>
                  {isContest ? <Trophy className="h-5 w-5 text-warning" /> : <Code className="h-5 w-5 text-primary" />}
                </div>
                <div>
                  <h1 className="text-xl font-bold">Select Problems</h1>
                  <p className="text-sm text-muted-foreground">
                    {roomName || contestName} • Code: {roomCode}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Selected Problems</p>
                <p className="font-semibold">
                  {isContest ? selectedContestProblems.length : selectedProblems.length}
                </p>
              </div>
              {!isContest && totalEstimatedTime > 0 && (
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Est. Time</p>
                  <p className="font-semibold">{totalEstimatedTime} min</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Selection Summary */}
          <Card className="bg-gradient-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold">Problem Selection</h2>
                  <p className="text-muted-foreground">
                    Choose problems from multiple topics for your {isContest ? 'contest' : 'collaborative session'}
                  </p>
                </div>
                <Button 
                  onClick={handleStartSession}
                  disabled={isContest ? selectedContestProblems.length === 0 : selectedProblems.length === 0}
                  className={isContest ? 'bg-warning hover:bg-warning/90 text-warning-foreground' : ''}
                >
                  {isContest ? 'Start Contest' : 'Start Room'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Contest Problem Selection */}
          {isContest ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  <CardTitle>Select Contest Problems</CardTitle>
                </div>
                <CardDescription>Choose up to 5 problems from different topics for your contest</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Topic Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Topic</label>
                  {loadingTopics ? (
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">Loading topics...</span>
                    </div>
                  ) : (
                    <Select
                      value={selectedTopic?.toString()}
                      onValueChange={(value) => setSelectedTopic(parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a topic" />
                      </SelectTrigger>
                      <SelectContent>
                        {topics.map((topic) => (
                          <SelectItem key={topic.topicId} value={topic.topicId.toString()}>
                            <div className="flex items-center gap-2">
                              <Code className="h-4 w-4" />
                              {topic.topicName}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Selected Problems Summary */}
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
                  <span className="text-sm font-medium">
                    Selected Problems: {selectedContestProblems.length} / {CONTEST_CONFIG.MAX_PROBLEMS}
                  </span>
                  <Badge variant={selectedContestProblems.length === CONTEST_CONFIG.MAX_PROBLEMS ? "default" : "secondary"}>
                    {selectedContestProblems.length === CONTEST_CONFIG.MAX_PROBLEMS ? "Full" : "Available"}
                  </Badge>
                </div>

                {/* Contest Problem List */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Available Problems</label>
                  {loadingContestProblems ? (
                    <div className="flex items-center justify-center p-8">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Loading problems...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto border rounded-lg">
                      <div className="p-4 space-y-3">
                        {contestProblems.length === 0 ? (
                          <div className="text-center text-muted-foreground py-8">
                            <Code className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <p>No problems available for this topic</p>
                          </div>
                        ) : (
                          contestProblems.map((problem) => (
                            <div
                              key={problem.id}
                              className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-secondary/20 transition-colors"
                            >
                              <Checkbox
                                id={`contest-problem-${problem.id}`}
                                checked={selectedContestProblems.includes(problem.id)}
                                onCheckedChange={(checked) => 
                                  handleContestProblemToggle(problem.id, checked as boolean)
                                }
                                disabled={
                                  !selectedContestProblems.includes(problem.id) && 
                                  selectedContestProblems.length >= CONTEST_CONFIG.MAX_PROBLEMS
                                }
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <label
                                    htmlFor={`contest-problem-${problem.id}`}
                                    className="text-sm font-medium cursor-pointer"
                                  >
                                    {problem.title}
                                  </label>
                                  <Badge 
                                    variant="outline" 
                                    className={getDifficultyColor(problem.difficulty)}
                                  >
                                    {problem.difficulty}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Problem #{problem.id}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Clear Selection */}
                {selectedContestProblems.length > 0 && (
                  <Button
                    variant="outline"
                    onClick={() => setSelectedContestProblems([])}
                    className="w-full"
                  >
                    Clear Selection
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Category Selection Summary */}
          {selectedProblems.length > 0 && (
            <Card className="bg-muted/20 border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Selected by Category:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(selectedByCategory).map(([category, counts]) => (
                    counts.selected > 0 && (
                      <Badge key={category} variant="secondary" className="gap-1">
                        {getCategoryDisplayName(category)}: {counts.selected}/{counts.total}
                      </Badge>
                    )
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Category Tabs */}
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="space-y-6">
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="all" className="text-xs">All Topics</TabsTrigger>
              <TabsTrigger value="arrays" className="text-xs">Arrays</TabsTrigger>
              <TabsTrigger value="strings" className="text-xs">Strings</TabsTrigger>
              <TabsTrigger value="linked-list" className="text-xs">Linked Lists</TabsTrigger>
              <TabsTrigger value="trees" className="text-xs">Trees</TabsTrigger>
              <TabsTrigger value="graphs" className="text-xs">Graphs</TabsTrigger>
              <TabsTrigger value="dynamic-programming" className="text-xs">DP</TabsTrigger>
            </TabsList>

            {/* Category Header with Select All */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">
                  {activeCategory === 'all' ? 'All Problems' : getCategoryDisplayName(activeCategory)}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {filteredProblems.length} problems available
                  {activeCategory !== 'all' && selectedByCategory[activeCategory] && (
                    <span className="ml-2">
                      • {selectedByCategory[activeCategory].selected} selected
                    </span>
                  )}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSelectAllInCategory(activeCategory)}
              >
                {activeCategory === 'all' 
                  ? (selectedProblems.length === allProblems.length ? 'Deselect All' : 'Select All')
                  : (selectedByCategory[activeCategory]?.selected === selectedByCategory[activeCategory]?.total 
                      ? 'Deselect All' : 'Select All')
                }
              </Button>
            </div>

            {/* Problems Grid */}
            <div className="grid gap-4">
              {filteredProblems.map((problem) => {
                const isSelected = selectedProblems.includes(problem.id);
                
                return (
                  <Card 
                    key={problem.id}
                    className={`
                      bg-card/50 border-border/50 transition-all duration-200 cursor-pointer
                      ${isSelected ? 'bg-primary/5 border-primary/30 shadow-glow' : 'hover:bg-card/80'}
                    `}
                    onClick={() => handleProblemToggle(problem.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Checkbox
                          checked={isSelected}
                          onChange={() => handleProblemToggle(problem.id)}
                          className="mt-1"
                        />
                        
                        <div className="flex-1 space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-lg font-semibold">{problem.title}</h3>
                              <p className="text-muted-foreground mt-1">{problem.description}</p>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Badge className={getDifficultyColor(problem.difficulty)}>
                                {problem.difficulty}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex items-center gap-6 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{problem.estimatedTime} min</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Target className="h-4 w-4" />
                              <span>{problem.acceptanceRate}% acceptance</span>
                            </div>
                            <Badge variant="outline" className="capitalize">
                              {getCategoryDisplayName(problem.category)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {filteredProblems.length === 0 && (
              <Card className="bg-muted/20 border-border/50">
                <CardContent className="p-12 text-center">
                  <Code className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Problems Found</h3>
                  <p className="text-muted-foreground">
                    No problems available for the selected category.
                  </p>
                </CardContent>
              </Card>
            )}
          </Tabs>

            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectProblems;