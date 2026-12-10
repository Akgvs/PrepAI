import os
from pathlib import Path

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def get_structured_llm(schema):
    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()

    if gemini_key and "..." not in gemini_key:
        gemini = ChatGoogleGenerativeAI(
            google_api_key=gemini_key,
            model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            temperature=0.3,
            max_retries=0,
            timeout=8,
        ).with_structured_output(schema)
        if groq_key and "..." not in groq_key:
            groq = ChatGroq(
                api_key=groq_key,
                model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
                temperature=0.3,
            ).with_structured_output(schema)
            return gemini.with_fallbacks([groq])
        return gemini

    if groq_key and "..." not in groq_key:
        return ChatGroq(
            api_key=groq_key,
            model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
            temperature=0.3,
        ).with_structured_output(schema)

    raise RuntimeError("Set GEMINI_API_KEY or GROQ_API_KEY in server/.env")

