from typing import List, Literal

from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field

from llm import get_structured_llm


class QuizRequest(BaseModel):
    topic: str = Field(default="Full-Stack Development")
    techStack: str = Field(default="")
    focusAreas: str = Field(default="")
    difficulty: Literal["easy", "medium", "hard", "mixed"] = Field(default="medium")
    numberOfQuestions: int = Field(default=5, ge=1, le=15)


class QuizQuestion(BaseModel):
    question: str = Field(description="Technical multiple-choice question text")
    codeSnippet: str = Field(default="", description="Optional code snippet, or empty string")
    options: List[str] = Field(min_length=4, max_length=4, description="4 distinct answer options")
    correctAnswer: int = Field(ge=0, le=3, description="0-based index (0-3) of the correct option")
    explanation: str = Field(description="Clear explanation of the correct answer")
    topicTag: str = Field(default="General", description="Specific subtopic tag")
    difficulty: Literal["easy", "medium", "hard"] = Field(default="medium")


class QuizOutput(BaseModel):
    questions: List[QuizQuestion]


prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are a senior technical assessor. Generate exactly {numberOfQuestions} technical MCQs. "
        "Each question must have 4 distinct options, a 0-based correctAnswer (0-3), and a clear explanation.",
    ),
    (
        "human",
        "Topic: {topic}\nTech Stack: {techStack}\nFocus Areas: {focusAreas}\nDifficulty: {difficulty}",
    ),
])

chain = prompt | get_structured_llm(QuizOutput)


def generate_quiz(req: QuizRequest) -> QuizOutput:
    return chain.invoke({
        "topic": req.topic,
        "techStack": req.techStack or req.topic,
        "focusAreas": req.focusAreas or "Core concepts and edge cases",
        "difficulty": req.difficulty,
        "numberOfQuestions": req.numberOfQuestions,
    })
