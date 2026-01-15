import type { Applicant, Campus } from '../types';

// ===== INTERFACES =====

export interface SearchKeywords {
  campuses: Campus[];
  sports: string[];
  academics: string[];
  scores: string[];
  international: boolean;
  other: string[];
}

export interface CandidateRanking {
  applicant: Applicant;
  score: number;
  explanation: string;
  strengths: string[];
  risks: string[];
  interviewQuestions: string[];
}

export interface AISearchResult {
  query: string;
  keywords: SearchKeywords;
  results: CandidateRanking[];
  totalCandidates: number;
  searchTime: number;
}

// ===== KEYWORD PARSING =====

const CAMPUS_KEYWORDS: Record<string, Campus[]> = {
  'raleigh': ['Raleigh'],
  'houston': ['Houston'],
  'malaga': ['Malaga'],
  'spain': ['Malaga'],
  'dc': ['DC Metro'],
  'washington': ['DC Metro'],
  'metro': ['DC Metro'],
  'orange': ['Orange County'],
  'california': ['Orange County'],
  'ca': ['Orange County'],
  'county': ['Orange County']
};

const SPORT_KEYWORDS = [
  'soccer', 'football', 'basketball', 'tennis', 'swimming', 'track', 'field',
  'baseball', 'volleyball', 'golf', 'cross country', 'wrestling', 'gymnastics',
  'lacrosse', 'field hockey', 'softball', 'water polo', 'athlete', 'sports'
];

const ACADEMIC_KEYWORDS = [
  'academic', 'academics', 'gpa', 'grades', 'honor', 'honors', 'scholar',
  'scholarship', 'valedictorian', 'salutatorian', 'dean', 'merit', 'excellence',
  'achievement', 'achievements', 'school', 'education', 'study', 'studies'
];

const SCORE_KEYWORDS = [
  'high score', 'top score', 'excellent score', 'good score', 'score above',
  'score over', 'high performing', 'top performing', 'best candidates',
  'highest rated', 'top rated'
];

const INTERNATIONAL_KEYWORDS = [
  'international', 'foreign', 'overseas', 'abroad', 'non-american',
  'non-us', 'visa', 'passport', 'nationality', 'immigrant'
];

export class AISearchService {
  /**
   * Parse natural language query into structured keywords
   */
  parseQuery(query: string): SearchKeywords {
    const lowerQuery = query.toLowerCase();
    const words = lowerQuery.split(/\s+/);
    
    const keywords: SearchKeywords = {
      campuses: [],
      sports: [],
      academics: [],
      scores: [],
      international: false,
      other: []
    };

    // Parse campuses
    for (const [keyword, campuses] of Object.entries(CAMPUS_KEYWORDS)) {
      if (lowerQuery.includes(keyword)) {
        keywords.campuses.push(...campuses);
      }
    }

    // Parse sports
    for (const sport of SPORT_KEYWORDS) {
      if (lowerQuery.includes(sport)) {
        keywords.sports.push(sport);
      }
    }

    // Parse academics
    for (const academic of ACADEMIC_KEYWORDS) {
      if (lowerQuery.includes(academic)) {
        keywords.academics.push(academic);
      }
    }

    // Parse score-related terms
    for (const scoreKeyword of SCORE_KEYWORDS) {
      if (lowerQuery.includes(scoreKeyword)) {
        keywords.scores.push(scoreKeyword);
      }
    }

    // Parse international status
    keywords.international = INTERNATIONAL_KEYWORDS.some(keyword => 
      lowerQuery.includes(keyword)
    );

    // Collect other words not categorized
    keywords.other = words.filter(word => 
      word.length > 2 && 
      !CAMPUS_KEYWORDS[word] &&
      !SPORT_KEYWORDS.includes(word) &&
      !ACADEMIC_KEYWORDS.includes(word) &&
      !SCORE_KEYWORDS.some(sk => sk.includes(word)) &&
      !INTERNATIONAL_KEYWORDS.includes(word)
    );

    // Remove duplicates
    keywords.campuses = [...new Set(keywords.campuses)];
    keywords.sports = [...new Set(keywords.sports)];
    keywords.academics = [...new Set(keywords.academics)];
    keywords.scores = [...new Set(keywords.scores)];
    keywords.other = [...new Set(keywords.other)];

    return keywords;
  }

  /**
   * Calculate relevance score for an applicant based on keywords
   */
  calculateRelevanceScore(applicant: Applicant, keywords: SearchKeywords): number {
    let score = 0;
    const maxScore = 100;

    // Campus match (20 points)
    if (keywords.campuses.length > 0) {
      if (keywords.campuses.includes(applicant.campus)) {
        score += 20;
      }
    } else {
      score += 10; // Neutral if no campus specified
    }

    // Sports match (25 points)
    if (keywords.sports.length > 0) {
      const applicantSport = applicant.primarySport?.toLowerCase() || '';
      const sportsMatch = keywords.sports.some(sport => 
        applicantSport.includes(sport) || sport.includes(applicantSport)
      );
      if (sportsMatch) {
        score += 25;
        // Bonus for sport level
        if (applicant.sportLevel === 'Professional') score += 5;
        else if (applicant.sportLevel === 'Advanced') score += 3;
      }
    } else {
      score += 12; // Neutral if no sports specified
    }

    // Academic performance (20 points)
    if (keywords.academics.length > 0 || keywords.scores.length > 0) {
      if (applicant.gpa && applicant.gpa >= 3.5) {
        score += 15;
        if (applicant.gpa >= 3.8) score += 5; // Bonus for high GPA
      }
      if (applicant.academicAchievements && applicant.academicAchievements.length > 0) {
        score += 10;
      }
    } else {
      score += 10; // Neutral if no academics specified
    }

    // Application score (15 points)
    if (keywords.scores.length > 0) {
      if (applicant.applicationScore && applicant.applicationScore >= 85) {
        score += 15;
      } else if (applicant.applicationScore && applicant.applicationScore >= 75) {
        score += 10;
      }
    } else if (applicant.applicationScore) {
      score += Math.min(15, applicant.applicationScore / 100 * 15);
    }

    // International status (10 points)
    if (keywords.international) {
      const isInternational = applicant.nationality !== 'American';
      if (isInternational) {
        score += 10;
      }
    } else {
      score += 5; // Neutral if not specified
    }

    // Language skills bonus (5 points)
    if (applicant.languageSkills && applicant.languageSkills.length > 1) {
      score += 5;
    }

    // Experience bonus (5 points)
    if (applicant.yearsPlaying && applicant.yearsPlaying >= 5) {
      score += 5;
    }

    return Math.min(score, maxScore);
  }

  /**
   * Generate explanation for why a candidate was ranked
   */
  generateExplanation(applicant: Applicant, keywords: SearchKeywords, score: number): string {
    const reasons: string[] = [];

    if (keywords.campuses.includes(applicant.campus)) {
      reasons.push(`matches ${applicant.campus} campus preference`);
    }

    if (keywords.sports.length > 0 && applicant.primarySport) {
      const sportsMatch = keywords.sports.some(sport => 
        applicant.primarySport!.toLowerCase().includes(sport)
      );
      if (sportsMatch) {
        reasons.push(`plays ${applicant.primarySport} at ${applicant.sportLevel} level`);
      }
    }

    if (applicant.gpa && applicant.gpa >= 3.5) {
      reasons.push(`strong academic performance (GPA: ${applicant.gpa})`);
    }

    if (applicant.applicationScore && applicant.applicationScore >= 80) {
      reasons.push(`high application score (${applicant.applicationScore}/100)`);
    }

    if (keywords.international && applicant.nationality !== 'American') {
      reasons.push(`international student from ${applicant.nationality}`);
    }

    if (applicant.languageSkills && applicant.languageSkills.length > 1) {
      reasons.push(`multilingual (${applicant.languageSkills.join(', ')})`);
    }

    if (reasons.length === 0) {
      return `General match with ${score}% relevance score`;
    }

    return `Strong candidate because they ${reasons.join(', ')}`;
  }

  /**
   * Generate strengths for a candidate
   */
  generateStrengths(applicant: Applicant): string[] {
    const strengths: string[] = [];

    if (applicant.gpa && applicant.gpa >= 3.8) {
      strengths.push('Exceptional academic performance');
    } else if (applicant.gpa && applicant.gpa >= 3.5) {
      strengths.push('Strong academic record');
    }

    if (applicant.sportLevel === 'Professional') {
      strengths.push('Professional-level athletic ability');
    } else if (applicant.sportLevel === 'Advanced') {
      strengths.push('Advanced athletic skills');
    }

    if (applicant.languageSkills && applicant.languageSkills.length > 2) {
      strengths.push('Multilingual communication skills');
    }

    if (applicant.achievements && applicant.achievements.length > 2) {
      strengths.push('Proven track record of achievements');
    }

    if (applicant.academicAchievements && applicant.academicAchievements.length > 2) {
      strengths.push('Multiple academic honors');
    }

    if (applicant.yearsPlaying && applicant.yearsPlaying >= 7) {
      strengths.push('Extensive sports experience');
    }

    if (applicant.tags.includes('Leadership Potential')) {
      strengths.push('Natural leadership qualities');
    }

    if (strengths.length === 0) {
      strengths.push('Well-rounded candidate profile');
    }

    return strengths.slice(0, 4); // Limit to top 4 strengths
  }

  /**
   * Generate potential risks for a candidate
   */
  generateRisks(applicant: Applicant): string[] {
    const risks: string[] = [];

    if (applicant.gpa && applicant.gpa < 3.0) {
      risks.push('Below-average academic performance');
    }

    if (applicant.applicationScore && applicant.applicationScore < 70) {
      risks.push('Lower application score may indicate fit concerns');
    }

    if (applicant.pipelineState === 'Docs incompletos') {
      risks.push('Incomplete documentation may delay processing');
    }

    if (!applicant.submittedAt) {
      risks.push('Application not yet submitted');
    }

    if (applicant.nationality !== 'American' && !applicant.passportNumber) {
      risks.push('International student without passport documentation');
    }

    if (applicant.sportLevel === 'Beginner' && applicant.programType === 'Soccer') {
      risks.push('Limited sports experience for soccer-focused program');
    }

    if (!applicant.languageSkills || applicant.languageSkills.length === 1) {
      risks.push('Limited language skills may affect international program fit');
    }

    if (risks.length === 0) {
      risks.push('No significant risk factors identified');
    }

    return risks.slice(0, 3); // Limit to top 3 risks
  }

  /**
   * Generate interview questions for a candidate
   */
  generateInterviewQuestions(applicant: Applicant, _keywords: SearchKeywords): string[] {
    const questions: string[] = [];

    // Academic questions
    if (applicant.gpa && applicant.gpa >= 3.5) {
      questions.push('What academic achievements are you most proud of and why?');
    } else {
      questions.push('How do you plan to improve your academic performance in our program?');
    }

    // Sports questions
    if (applicant.primarySport) {
      questions.push(`Tell us about your experience with ${applicant.primarySport} and your goals in the sport.`);
      if (applicant.achievements && applicant.achievements.length > 0) {
        questions.push('Describe a challenging moment in your athletic career and how you overcame it.');
      }
    }

    // International/cultural questions
    if (applicant.nationality !== 'American') {
      questions.push('How do you think your international background will contribute to our program?');
      questions.push('What challenges do you anticipate in adapting to a new educational system?');
    }

    // Leadership and goals
    if (applicant.tags.includes('Leadership Potential')) {
      questions.push('Give us an example of when you demonstrated leadership in a challenging situation.');
    }

    questions.push('What are your long-term goals and how does our program fit into them?');
    questions.push('Why did you choose our specific campus and program?');

    // Program-specific questions
    if (applicant.programType === 'Mixed') {
      questions.push('How do you plan to balance academic and athletic commitments?');
    }

    return questions.slice(0, 5); // Limit to 5 questions
  }

  /**
   * Search and rank candidates based on natural language query
   */
  searchCandidates(query: string, applicants: Applicant[]): AISearchResult {
    const startTime = Date.now();
    
    // Parse the query
    const keywords = this.parseQuery(query);
    
    // Calculate scores and rank candidates
    const rankings: CandidateRanking[] = applicants
      .map(applicant => {
        const score = this.calculateRelevanceScore(applicant, keywords);
        const explanation = this.generateExplanation(applicant, keywords, score);
        const strengths = this.generateStrengths(applicant);
        const risks = this.generateRisks(applicant);
        const interviewQuestions = this.generateInterviewQuestions(applicant, keywords);

        return {
          applicant,
          score,
          explanation,
          strengths,
          risks,
          interviewQuestions
        };
      })
      .sort((a, b) => b.score - a.score) // Sort by score descending
      .slice(0, 10); // Limit to top 10 results

    const searchTime = Date.now() - startTime;

    return {
      query,
      keywords,
      results: rankings,
      totalCandidates: applicants.length,
      searchTime
    };
  }

  /**
   * Get sample search queries for demonstration
   */
  getSampleQueries(): string[] {
    return [
      'Find high-scoring soccer players from Raleigh campus',
      'Show me international students with strong academics',
      'Top athletes from Houston with leadership potential',
      'Academic excellence candidates for mixed program',
      'Spanish-speaking students with basketball experience',
      'High GPA applicants from Orange County campus',
      'Professional level athletes with multilingual skills',
      'Students with excellent scores ready for interview'
    ];
  }
}

// Export singleton instance
export const aiSearchService = new AISearchService();