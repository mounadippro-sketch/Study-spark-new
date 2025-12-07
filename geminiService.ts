import { GoogleGenAI, Type } from "@google/genai";
import { GradeLevel, LessonTopic, LessonContent, QuizQuestion } from "../types";

// Initialize the client. API_KEY is assumed to be in process.env
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_FAST = 'gemini-2.5-flash';

/**
 * Generates a comprehensive curriculum map based on grade level and interests.
 */
export const generateCurriculum = async (
  grade: GradeLevel,
  interests: string[]
): Promise<LessonTopic[]> => {
  const interestStr = interests.join(", ");
  const prompt = `
    Create a comprehensive 8-day Science Learning Map for a ${grade} student.
    The student loves: ${interestStr}.
    
    The map should cover the core science pillars suitable for ${grade}:
    - Physics (Forces, Energy)
    - Chemistry (Matter, Reactions)
    - Biology (Life, Ecosystems)
    - Earth Science (Planets, Weather)

    Format titles as "Day 1: [Topic]", "Day 2: [Topic]".
    Make the descriptions exciting and related to their interests.
    Return strictly JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              icon: { type: Type.STRING, description: "A simple emoji representing the topic" },
              day: { type: Type.INTEGER }
            },
            required: ["id", "title", "description", "icon", "day"]
          }
        }
      }
    });

    if (response.text) {
      const topics = JSON.parse(response.text);
      return topics.map((t: any, index: number) => ({
        ...t,
        status: index === 0 ? 'unlocked' : 'locked' // Unlock first day by default
      }));
    }
    throw new Error("No curriculum data");
  } catch (error) {
    console.error("Curriculum Gen Error:", error);
    // Fallback
    return [
      { id: '1', day: 1, title: 'Day 1: The Solar System', description: 'Explore the planets!', status: 'unlocked', icon: '🪐' },
      { id: '2', day: 2, title: 'Day 2: Kitchen Chemistry', description: 'Mixing matter.', status: 'locked', icon: '🧪' },
      { id: '3', day: 3, title: 'Day 3: Force & Motion', description: 'How things move.', status: 'locked', icon: '🚀' },
      { id: '4', day: 4, title: 'Day 4: Plant Power', description: 'How plants eat sunlight.', status: 'locked', icon: '🌱' },
    ];
  }
};

/**
 * Generates an interactive lesson with multiple scenes (slides).
 */
export const generateLessonContent = async (
  topicTitle: string,
  grade: GradeLevel,
  interests: string[],
  learningStyle: string
): Promise<LessonContent> => {
  const prompt = `
    Create a highly interactive, 5-scene science lesson for a ${grade} student about "${topicTitle}".
    Student interests: ${interests.join(", ")}.
    Learning style: ${learningStyle}.

    The lesson should feel like a story or a video.
    
    Return a JSON object with a 'scenes' array.
    Scene Types:
    1. 'intro': Hook the student.
    2. 'concept': Explain the main idea clearly.
    3. 'video': Describe a video concept (animation) that explains the "HOW".
    4. 'interactive': A scenario where the user must choose an option.
    5. 'quiz': A check for understanding.

    For 'visualDescription', provide a short keyword string to generate an image (e.g. "volcano erupting cartoon").
    Use simple English.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topicTitle: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ['intro', 'concept', 'video', 'interactive', 'quiz'] },
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  interactionData: {
                    type: Type.OBJECT,
                    properties: {
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctIndex: { type: Type.INTEGER },
                      feedback: { type: Type.STRING }
                    },
                    nullable: true
                  }
                },
                required: ["type", "title", "content", "visualDescription"]
              }
            }
          },
          required: ["topicTitle", "scenes"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as LessonContent;
    }
    throw new Error("Failed to generate lesson");
  } catch (error) {
    console.error("Lesson Gen Error:", error);
    return {
      topicTitle: topicTitle,
      scenes: [
        { type: 'intro', title: 'Welcome!', content: 'Let us start our journey into ' + topicTitle, visualDescription: 'science lab cartoon' }
      ]
    };
  }
};

/**
 * Generates a 10-question quiz for the end of the lesson.
 */
export const generateQuiz = async (
  topicTitle: string,
  grade: GradeLevel
): Promise<QuizQuestion[]> => {
  const prompt = `
    Create a simple 10-question multiple choice quiz about "${topicTitle}" for a ${grade} student.
    Use simple English words.
    Return JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  text: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING, description: "Simple explanation of why the answer is correct" }
                },
                required: ["id", "text", "options", "correctIndex", "explanation"]
              }
            }
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return data.questions;
    }
    throw new Error("Failed to generate quiz");
  } catch (error) {
    console.error("Quiz Gen Error:", error);
    // Fallback
    return Array(10).fill(null).map((_, i) => ({
      id: i.toString(),
      text: `Question ${i + 1} about ${topicTitle}`,
      options: ['Answer A', 'Answer B', 'Answer C', 'Answer D'],
      correctIndex: 0,
      explanation: 'This is the correct answer because of science.'
    }));
  }
};

/**
 * Chat Stream wrapper
 */
export const createChatSession = (systemInstruction: string) => {
  return ai.chats.create({
    model: MODEL_FAST,
    config: { systemInstruction }
  });
};
