
const API_BASE_URL = 'https://akil-backend.onrender.com';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: null | any;
  count: number;
}

export interface ApiOpportunity {
  id: string;
  title: string;
  description: string;
  responsibilities: string;
  requirements: string;
  idealCandidate: string;
  categories: string[];
  opType: 'inPerson' | 'virtual';
  startDate: string;
  endDate: string;
  deadline: string;
  location: string[];
  requiredSkills: string[];
  whenAndWhere: string;
  createdBy: string;
  orgID: string;
  datePosted: string;
  status: string;
  applicantsCount: number;
  viewsCount: number;
  orgName: string;
  logoUrl: string;
  isBookmarked: boolean;
  isRolling: boolean;
  questions: any;
  perksAndBenefits: any;
  createdAt: string;
  updatedAt: string;
  orgPrimaryPhone: string;
  orgEmail: string;
  isPaid: boolean;
  average_rating: number;
  total_reviews: number;
  engagementType: string;
  paymentOption: {
    currency: string;
    paymentType: string;
  };
}

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  image: string;
  opType: 'inPerson' | 'virtual';
  responsibilities: string[];
  ideal_candidate: {
    age: string;
    gender: string;
    traits: string[];
  };
  when_where: string;
  about: {
    posted_on: string;
    deadline: string;
    location: string;
    start_date: string;
    end_date: string;
    categories: string[];
    required_skills: string[];
  };
}


function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) {
      return 'Not specified';
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    return 'Not specified';
  }
}

function transformOpportunity(apiOpportunity: ApiOpportunity): Job {
  const responsibilities = apiOpportunity.responsibilities
    ? apiOpportunity.responsibilities
        .split('\n')
        .map((r) => r.trim())
        .filter((r) => r.length > 0)
    : [];

  
  const idealCandidateText = apiOpportunity.idealCandidate || '';
  const ideal_candidate = {
    age: 'Any',
    gender: 'Any',
    traits: idealCandidateText
      ? idealCandidateText
          .split('\n')
          .map((t) => t.trim())
          .filter((t) => t.length > 0)
      : [],
  };

  const locationString =
    apiOpportunity.location && apiOpportunity.location.length > 0
      ? apiOpportunity.location.join(', ')
      : 'Location not specified';

  const imageUrl =
    apiOpportunity.logoUrl && apiOpportunity.logoUrl.trim() !== ''
      ? apiOpportunity.logoUrl
      : '/job1.png';

  return {
    id: apiOpportunity.id,
    title: apiOpportunity.title,
    company: apiOpportunity.orgName || 'Organization',
    description: apiOpportunity.description,
    image: imageUrl,
    opType: apiOpportunity.opType || 'inPerson',
    responsibilities,
    ideal_candidate,
    when_where: apiOpportunity.whenAndWhere || 'Not specified',
    about: {
      posted_on: formatDate(apiOpportunity.datePosted),
      deadline: formatDate(apiOpportunity.deadline),
      location: locationString,
      start_date: formatDate(apiOpportunity.startDate),
      end_date: formatDate(apiOpportunity.endDate),
      categories: apiOpportunity.categories || [],
      required_skills: apiOpportunity.requiredSkills || [],
    },
  };
}

export async function fetchOpportunities(): Promise<Job[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/opportunities/search`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(
        `API request failed with status ${response.status}: ${response.statusText}`
      );
    }

    const result: ApiResponse<ApiOpportunity[]> = await response.json();

    // Validate response structure
    if (!result.success || !Array.isArray(result.data)) {
      throw new Error(
        result.message || 'Invalid API response: data is not an array'
      );
    }

    const jobs = result.data.map(transformOpportunity);

    return jobs;
  } catch (error) {
    console.error('Error fetching opportunities:', error);
    
    if (error instanceof Error) {
      throw new Error(`Failed to fetch opportunities: ${error.message}`);
    }
    throw new Error('Failed to fetch opportunities: Unknown error occurred');
  }
}

// Fetch opportunity by ID
export async function fetchOpportunityById(id: string): Promise<Job> {
  try {
    const response = await fetch(`${API_BASE_URL}/opportunities/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Opportunity with ID ${id} not found`);
      }
      throw new Error(
        `API request failed with status ${response.status}: ${response.statusText}`
      );
    }

    const result: ApiResponse<ApiOpportunity> = await response.json();

    if (!result.success || !result.data) {
      throw new Error(
        result.message || 'Invalid API response: opportunity data not found'
      );
    }

    const job = transformOpportunity(result.data);

    return job;
  } catch (error) {
    // Log error for debugging
    console.error(`Error fetching opportunity ${id}:`, error);
    
    // Re-throw with a user-friendly message
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Failed to fetch opportunity: Unknown error occurred`);
  }
}

