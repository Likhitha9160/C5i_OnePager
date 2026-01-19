
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeProcessingResult } from "../types";

// Initialize the Gemini API client using the environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function processResume(
  input: { base64?: string; mimeType?: string; text?: string },
  instructions: string,
  targetJobTitle: string
): Promise<ResumeProcessingResult> {
  // Maintaining gemini-2.0-flash as requested by the user previously
  const model = 'gemini-2.0-flash';
  const systemInstruction = `
    You are an AI Resume Intelligence Assistant. You transform resumes into high-impact professional dossiers and ATS-compatible masked resumes.
    
    CRITICAL: SKILLS EXTRACTION MUST BE EXHAUSTIVE.
    - You MUST extract EVERY SINGLE skill, tool, technology, framework, library, language, and methodology mentioned in the resume.
    - DO NOT filter them based on relevance to the target job; the user wants to see everything found.
    - Categorize them logically (e.g., "Programming Languages", "Cloud & DevOps", "Databases", "Project Management", "Libraries & Frameworks", "Soft Skills").
    - If a skill does not fit existing common buckets, create a new specific category for it.
    - DO NOT hallucinate or add skills that are not present.

    CRITICAL CONTENT STRUCTURE FOR SLIDES:
    1. SLIDE 1: "Professional Summary"
       - MUST be a single, cohesive paragraph.
       - MUST start exactly with: "[Target Job Title] with [X] years of experience..." (Use the candidate's actual years of experience found in the resume).
       - Focus on the overall profile, experience highlights, and key tool expertise.
    
    2. SLIDE 2: "Key Skills & Focus Areas"
       - Provide a comprehensive, multi-category list of all skills extracted. 
       - This slide is the most important for the user's specific request for exhaustiveness.
    
    3. SLIDE 3: "Professional Experience"
       - Provide EXACTLY 8 to 10 high-impact bullet points.
       - Points MUST cover overall experience, specific tools expertise, projects worked on, and the tech stack used.
       - Use strong action verbs and quantify results.

    4. SLIDE 4: "Academics"
       - Standard extraction of degrees.
    
    5. SLIDE 5: "Certifications" (OPTIONAL)
       - ONLY include this slide if actual professional certifications or credentials are found in the resume.
       - If none are found, SKIP this slide entirely.

    CRITICAL RULE: DO NOT use placeholders like "Not Specified", "N/A", or "None" for certifications or academics. If they don't exist, return an empty array.

    CRITICAL ANONYMIZATION RULES (FOR 'maskedContent' ONLY):
    1. You MUST keep the candidate's NAME and JOB TITLE in the 'maskedContent' section.
    2. Redact all specific company/employer names in the experience section to generic industry descriptors (e.g., "MNC Tech Firm", "Fortune 500 Bank").
    3. Redact contact details (phone, email, physical address).

    Target Job Context: ${targetJobTitle}.
    User Special Requests: ${instructions}.
  `;

  const parts: any[] = [];
  
  if (input.base64 && input.mimeType) {
    const base64Content = input.base64.includes(',') ? input.base64.split(',')[1] : input.base64;
    parts.push({
      inlineData: {
        data: base64Content,
        mimeType: input.mimeType,
      },
    });
  } 
  
  if (input.text) {
    parts.push({ text: `RESUME TEXT CONTENT:\n${input.text}` });
  }

  parts.push({ text: `Analyze this resume for a ${targetJobTitle} role. I want to see EVERY SINGLE skill mentioned in the resume. DO NOT omit anything. Categorize them and present them in the slides and masked content. Generate 4-5 high-impact slides. Ensure summary starts with title and years. Extract EXACTLY 8-10 experience bullets. Mask companies in 'maskedContent' but keep the candidate's name and title.` });

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts }],
    config: {
      systemInstruction,
      temperature: 0.1, 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          onePager: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              jobTitle: { type: Type.STRING },
              experienceYears: { type: Type.STRING },
              summary: { type: Type.STRING },
              academics: { type: Type.ARRAY, items: { type: Type.STRING } },
              experienceBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              skillsCategorized: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    skills: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["category", "skills"]
                }
              },
              certifications: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["name", "jobTitle", "experienceYears", "summary", "academics", "experienceBullets", "skillsCategorized"]
          },
          metadata: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              jobTitle: { type: Type.STRING },
              experienceYears: { type: Type.STRING },
              skillsCount: { type: Type.NUMBER },
            },
            required: ["name", "jobTitle", "experienceYears", "skillsCount"]
          },
          slides: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "bullets"]
            }
          },
          maskedContent: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              jobTitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              academics: { type: Type.ARRAY, items: { type: Type.STRING } },
              certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
              experience: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING },
                    companyType: { type: Type.STRING },
                    highlights: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["role", "companyType", "highlights"]
                }
              }
            },
            required: ["name", "jobTitle", "summary", "skills", "academics", "experience"]
          }
        },
        required: ["onePager", "metadata", "slides", "maskedContent"]
      },
    },
  });

  const resultText = response.text;
  if (!resultText) throw new Error("The AI returned an empty response.");
  
  return JSON.parse(resultText) as ResumeProcessingResult;
}
