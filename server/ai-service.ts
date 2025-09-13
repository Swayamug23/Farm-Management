// Rule-based AI recommendation service
// In a real implementation, this could be enhanced with OpenAI integration

interface DrugRecommendation {
  id: string;
  name: string;
  confidence: number;
  reason: string;
}

interface AIRecommendationRequest {
  diagnosis: string;
  animalSpecies?: string;
  previousTreatments?: string[];
}

const DRUG_RULES: Record<string, DrugRecommendation[]> = {
  mastitis: [
    {
      id: "penicillin-g",
      name: "Penicillin G",
      confidence: 0.9,
      reason: "Highly effective against gram-positive bacteria commonly causing mastitis"
    },
    {
      id: "ceftiofur",
      name: "Ceftiofur",
      confidence: 0.85,
      reason: "Broad spectrum antibiotic with shorter withdrawal period"
    }
  ],
  respiratory: [
    {
      id: "oxytetracycline",
      name: "Oxytetracycline",
      confidence: 0.88,
      reason: "Effective against respiratory pathogens in cattle"
    },
    {
      id: "tilmicosin",
      name: "Tilmicosin",
      confidence: 0.82,
      reason: "Specifically designed for respiratory infections in livestock"
    }
  ],
  parasitic: [
    {
      id: "ivermectin",
      name: "Ivermectin",
      confidence: 0.95,
      reason: "Gold standard for parasitic infections"
    }
  ],
  lameness: [
    {
      id: "penicillin-g",
      name: "Penicillin G",
      confidence: 0.75,
      reason: "Effective for bacterial foot infections"
    }
  ]
};

export function getAIRecommendations(request: AIRecommendationRequest): DrugRecommendation[] {
  const diagnosis = request.diagnosis.toLowerCase();
  
  // Simple keyword matching - could be enhanced with NLP
  for (const [condition, recommendations] of Object.entries(DRUG_RULES)) {
    if (diagnosis.includes(condition)) {
      return recommendations;
    }
  }
  
  // Check for specific keywords
  if (diagnosis.includes("cough") || diagnosis.includes("pneumonia") || diagnosis.includes("lung")) {
    return DRUG_RULES.respiratory;
  }
  
  if (diagnosis.includes("worm") || diagnosis.includes("parasite")) {
    return DRUG_RULES.parasitic;
  }
  
  if (diagnosis.includes("foot") || diagnosis.includes("hoof") || diagnosis.includes("lame")) {
    return DRUG_RULES.lameness;
  }
  
  // Fallback to safe, general-purpose recommendations
  return [
    {
      id: "penicillin-g",
      name: "Penicillin G",
      confidence: 0.6,
      reason: "Safe, broad-spectrum antibiotic suitable for general bacterial infections"
    }
  ];
}

export async function getEnhancedRecommendations(request: AIRecommendationRequest): Promise<DrugRecommendation[]> {
  // This could be enhanced with OpenAI integration in the future
  // For now, use the rule-based system
  return getAIRecommendations(request);
}
