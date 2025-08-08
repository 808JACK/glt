import { PROBLEM_SERVICE_URL } from './constants';

export interface Problem {
  id: number;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topicIds: number[];
  createdAt: string | null;
  content: string;
  constraints: string;
  inputFormat: string;
  outputFormat: string;
  examples: Array<{
    input: string;
    output: string;
  }>;
  template: string;
  functionName: string;
  methodSignature: string;
  supportedLanguages: string[];
}

export interface Topic {
  topicId: number;
  topicName: string;
}

export interface ProblemListItem {
  id: number;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

export const problemService = {
  async getProblem(problemId: number, language: string = 'python'): Promise<Problem | null> {
    try {
      const response = await fetch(`${PROBLEM_SERVICE_URL}/problem/${problemId}?language=${language}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const problem = await response.json();
        return problem;
      } else {
        console.error('Failed to fetch problem:', response.status);
        return null;
      }
    } catch (error) {
      console.error('Error fetching problem:', error);
      return null;
    }
  },

  async getAllTopics(): Promise<Topic[]> {
    try {
      const response = await fetch(`${PROBLEM_SERVICE_URL}/problem/topicList`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const topics = await response.json();
        return Array.isArray(topics) ? topics : [];
      } else {
        console.error('Failed to fetch topics:', response.status);
        return [];
      }
    } catch (error) {
      console.error('Error fetching topics:', error);
      return [];
    }
  },

  async getProblemsByTopic(topicId: number): Promise<ProblemListItem[]> {
    try {
      const response = await fetch(`${PROBLEM_SERVICE_URL}/problem/topic/${topicId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const problems = await response.json();
        return Array.isArray(problems) ? problems : [];
      } else {
        console.error('Failed to fetch problems by topic:', response.status);
        return [];
      }
    } catch (error) {
      console.error('Error fetching problems by topic:', error);
      return [];
    }
  },

  getDifficultyColor(difficulty: string): string {
    switch (difficulty) {
      case 'EASY':
        return 'text-green-600';
      case 'MEDIUM':
        return 'text-yellow-600';
      case 'HARD':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  },

  getDifficultyBadgeColor(difficulty: string): string {
    switch (difficulty) {
      case 'EASY':
        return 'bg-green-100 text-green-800';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800';
      case 'HARD':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
};

export default problemService;