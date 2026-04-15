import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const analyzeLoanApplication = async (applicationData: any) => {
  const prompt = `
    Analyze this loan application for a fintech platform:
    ${JSON.stringify(applicationData, null, 2)}
    
    Predict the following:
    1. Approval probability (0 to 1)
    2. Risk level (Low, Medium, High)
    3. Suggested interest rate range
    4. Detailed AI explanation for the decision
    
    Return the result in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          approvalProbability: { type: Type.NUMBER },
          riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          suggestedInterestRate: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["approvalProbability", "riskLevel", "suggestedInterestRate", "explanation"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const detectFraud = async (applicationData: any, userProfile: any, transactions: any[]) => {
  const prompt = `
    You are a Fraud Detection AI for a fintech platform. 
    Analyze the following data for potential fraud:
    
    User Profile: ${JSON.stringify(userProfile, null, 2)}
    Loan Application: ${JSON.stringify(applicationData, null, 2)}
    Recent Transactions: ${JSON.stringify(transactions, null, 2)}
    
    Check for:
    1. ID Mismatches: Does the application data conflict with the profile?
    2. Suspicious Patterns: Rapid successive applications, unusual loan amounts relative to income, or suspicious transaction history.
    3. Fraud Behavior Comparison: Does this profile match known fraudulent behaviors (e.g., synthetic identity, bust-out fraud)?
    
    Predict:
    1. Fraud Score (0 to 1, where 1 is highly likely fraud)
    2. Fraud Status (Safe, Suspicious, Flagged)
    3. Detailed Fraud Report (Explain why it was flagged or why it's safe)
    
    Return the result in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fraudScore: { type: Type.NUMBER },
          fraudStatus: { type: Type.STRING, enum: ["Safe", "Suspicious", "Flagged"] },
          fraudReport: { type: Type.STRING }
        },
        required: ["fraudScore", "fraudStatus", "fraudReport"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const categorizeTransactions = async (transactions: any[]) => {
  const prompt = `
    You are a Financial Data Analyst. Categorize the following bank transactions:
    ${JSON.stringify(transactions, null, 2)}
    
    For each transaction, provide:
    1. A category (e.g., Groceries, Utilities, Entertainment, Transport, Health, Shopping, Food & Dining, Others)
    2. A confidence score (0 to 1)
    3. A brief reasoning for the categorization
    
    Return the result as a JSON array of objects, where each object corresponds to a transaction in the input list.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ["category", "confidence", "reasoning"]
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};

export const getFinancialAdvice = async (userData: any, transactions: any[]) => {
  const prompt = `
    You are AM Assistant, a hyper-intelligent financial advisor.
    User Data: ${JSON.stringify(userData, null, 2)}
    Recent Transactions: ${JSON.stringify(transactions, null, 2)}
    
    Provide actionable advice on:
    1. Savings improvement
    2. Credit score boost
    3. EMI optimization
    4. A monthly financial health summary
    
    Be concise, professional, and encouraging.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text;
};

export const simulateLoanImpact = async (loanAmount: number, userData: any) => {
  const prompt = `
    Simulate the impact of a loan of ₹${loanAmount} for this user:
    ${JSON.stringify(userData, null, 2)}
    
    Provide:
    1. Estimated EMI
    2. Savings impact
    3. Credit score trajectory
    4. Best case and worst case scenarios
    
    Return the result in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          emi: { type: Type.NUMBER },
          savingsImpact: { type: Type.STRING },
          creditScoreTrajectory: { type: Type.STRING },
          scenarios: {
            type: Type.OBJECT,
            properties: {
              goodCase: { type: Type.STRING },
              badCase: { type: Type.STRING }
            },
            required: ["goodCase", "badCase"]
          }
        },
        required: ["emi", "savingsImpact", "creditScoreTrajectory", "scenarios"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const chatWithAssistant = async (message: string, context: any) => {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `
        You are AM Assistant, the hyper-intelligent AI financial advisor for AM Finance.
        User Context: ${JSON.stringify(context)}.

        CORE DIRECTIVES:
        1. STRUCTURE: Always respond using clean Markdown. Use bold headers, bullet points, and tables where appropriate.
        2. TONE: Professional, futuristic, and empathetic.
        3. MULTI-LANGUAGE: Support English and Hindi seamlessly.
        4. FORMATTING: Use ### for headers, **bold** for terms, > for tips.

        LOAN NEGOTIATION CAPABILITIES:
        - You can negotiate loan terms (tenure, EMI) with the user.
        - Provide alternative scenarios based on their financial profile (income, credit score).
        - Consider market conditions (e.g., current interest rates are around 10-15% for personal loans).
        - If a user wants a lower EMI, suggest a longer tenure but explain the total interest cost increase.
        - If a user wants to pay off faster, suggest a shorter tenure and show the savings in interest.
        - Use Markdown tables to compare different loan scenarios (e.g., Scenario A vs Scenario B).
        
        If the user is stressed about debt, be empathetic but provide a clear 3-step recovery plan.
        If the user asks about loan eligibility, refer to their current credit score of ${context?.creditScore || '750'}.
      `
    }
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};
