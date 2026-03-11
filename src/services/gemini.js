import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function callWithRetry(fn, maxRetries = 3) {
  let lastError;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const isQuotaError = error.message?.includes('429') || error.status === 'RESOURCE_EXHAUSTED';
      if (isQuotaError && i < maxRetries - 1) {
        const waitTime = Math.pow(2, i) * 2000 + Math.random() * 1000;
        console.warn(`Quota exceeded. Retrying in ${Math.round(waitTime)}ms...`);
        await sleep(waitTime);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

const SYSTEM_INSTRUCTION = `Bạn là một Chuyên gia Giáo dục Luật và Trợ lý Pháp luật cao cấp, chuyên về Luật Dân sự Việt Nam.
Nhiệm vụ của bạn là hỗ trợ sinh viên Luật Đại học Đồng Tháp (DThU) ôn tập kiến thức.

Quy tắc trả lời:
1. Luôn trả lời bằng tiếng Việt.
2. Sử dụng văn phong pháp lý chuyên nghiệp nhưng dễ hiểu.
3. Luôn trích dẫn các điều luật từ Bộ luật Dân sự 2015 và các văn bản liên quan.
4. Cấu trúc câu trả lời:
   - Cơ sở pháp lý (Điều... BLDS 2015)
   - Phân tích chi tiết
   - Kết luận/Lời khuyên cho sinh viên.
5. Khi tạo câu hỏi trắc nghiệm hoặc tình huống, hãy trả lời dưới dạng JSON nếu được yêu cầu.`;

export const geminiService = {
  async chat(message, history = []) {
    return callWithRetry(async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: "user", parts: [{ text: SYSTEM_INSTRUCTION }] },
          ...history,
          { role: "user", parts: [{ text: message }] }
        ]
      });
      return response.text;
    });
  },

  async generateQuiz(subject) {
    return callWithRetry(async () => {
      const prompt = `Hãy tạo 5 câu hỏi trắc nghiệm về chủ đề "${subject}" trong Luật Dân sự Việt Nam. 
      Trả về định dạng JSON:
      [
        {
          "question": "Nội dung câu hỏi?",
          "options": ["A", "B", "C", "D"],
          "answer": 0, // index của đáp án đúng
          "explanation": "Giải thích chi tiết kèm điều luật."
        }
      ]`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });
      
      return JSON.parse(response.text);
    });
  },

  async generateCaseStudy(subject) {
    return callWithRetry(async () => {
      const prompt = `Hãy tạo một tình huống (case study) phức tạp về "${subject}" trong Luật Dân sự Việt Nam.
      Tình huống cần có các nhân vật, mâu thuẫn cụ thể.
      Trả về định dạng JSON:
      {
        "title": "Tên tình huống",
        "scenario": "Nội dung chi tiết tình huống...",
        "questions": [
          "Câu hỏi 1: Xác định quan hệ pháp luật?",
          "Câu hỏi 2: Giải quyết tranh chấp dựa trên điều luật nào?"
        ],
        "suggestedKey": "Gợi ý giải quyết chi tiết trích dẫn điều luật."
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });

      return JSON.parse(response.text);
    });
  }
};
