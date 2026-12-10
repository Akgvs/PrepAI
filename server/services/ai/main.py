from fastapi import FastAPI, HTTPException
from quiz_chain import QuizOutput, QuizRequest, generate_quiz
from resume_chain import (
    ATSScoreOutput,
    ATSScoreRequest,
    ImproveDescriptionOutput,
    ImproveDescriptionRequest,
    RewriteBulletOutput,
    RewriteBulletRequest,
    improve_description,
    rewrite_bullet,
    score_resume,
)

app = FastAPI(title="PrepAI LangChain Service", version="1.0.0")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/quiz/generate", response_model=QuizOutput)
def generate_quiz_endpoint(payload: QuizRequest):
    try:
        return generate_quiz(payload)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/resume/score", response_model=ATSScoreOutput)
def score_resume_endpoint(payload: ATSScoreRequest):
    try:
        return score_resume(payload)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/resume/rewrite-bullet", response_model=RewriteBulletOutput)
def rewrite_bullet_endpoint(payload: RewriteBulletRequest):
    try:
        return rewrite_bullet(payload)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/resume/improve", response_model=ImproveDescriptionOutput)
def improve_description_endpoint(payload: ImproveDescriptionRequest):
    try:
        return improve_description(payload)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
