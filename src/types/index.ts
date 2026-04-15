export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: 'user' | 'admin';
  creditScore?: number;
  income?: number;
  employmentStatus?: string;
  savingsRatio?: number;
  points?: number;
  createdAt: any;
}

export interface Loan {
  id: string;
  userId: string;
  type: 'Personal' | 'Education' | 'Business' | 'Home' | 'Auto';
  amount: number;
  tenure: number;
  status: 'pending' | 'approved' | 'rejected';
  approvalProbability?: number;
  riskLevel?: 'Low' | 'Medium' | 'High';
  interestRate?: number;
  aiExplanation?: string;
  createdAt: any;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  category: string;
  description?: string;
  date: any;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: any;
}
