from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field

from llm import get_structured_llm


class ATSScoreRequest(BaseModel):
    targetRole: str = Field(default="Software Engineer")
    personalInfo: Dict[str, Any] = Field(default_factory=dict)
    summary: str = Field(default="")
    experience: List[Dict[str, Any]] = Field(default_factory=list)
    education: List[Dict[str, Any]] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    projects: List[Dict[str, Any]] = Field(default_factory=list)
    certifications: List[Dict[str, Any]] = Field(default_factory=list)


class ATSSections(BaseModel):
    contactInfo: int = Field(ge=0, le=100)
    summary: int = Field(ge=0, le=100)
    experience: int = Field(ge=0, le=100)
    education: int = Field(ge=0, le=100)
    skills: int = Field(ge=0, le=100)
    formatting: int = Field(ge=0, le=100)


class ATSScoreOutput(BaseModel):
    overall: int = Field(ge=0, le=100, description="Overall ATS compatibility score (0-100)")
    sections: ATSSections
    suggestions: List[str] = Field(description="Actionable improvements to raise ATS score")
    keywords: List[str] = Field(description="Missing or high-value role keywords to include")


class RewriteBulletRequest(BaseModel):
    bullet: str = Field(min_length=1)
    role: str = Field(default="")
    company: str = Field(default="")


class RewriteBulletOutput(BaseModel):
    rewritten: str = Field(description="Concise STAR-method resume bullet with strong action verb and impact")


class ImproveDescriptionRequest(BaseModel):
    current: str = Field(min_length=1)
    type: str = Field(default="experience")


class ImproveDescriptionOutput(BaseModel):
    improved: str = Field(
        description="Single impactful, quantified, action-verb-driven paragraph aligned with industry standards"
    )


_ats_prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are an expert technical recruiter and ATS resume evaluator. "
        "Score the candidate's resume objectively for the target role, provide section scores (0-100), "
        "concrete improvement suggestions, and missing high-impact ATS keywords.",
    ),
    (
        "human",
        "Target Role: {targetRole}\n"
        "Personal Info: {personalInfo}\n"
        "Summary: {summary}\n"
        "Experience: {experience}\n"
        "Education: {education}\n"
        "Skills: {skills}\n"
        "Projects: {projects}\n"
        "Certifications: {certifications}",
    ),
])

_rewrite_prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are an expert technical resume writer. Rewrite the bullet point using the STAR method "
        "(Situation/Task, Action, measurable Result) in one concise, high-impact resume bullet.",
    ),
    (
        "human",
        "Role: {role}\nCompany: {company}\nOriginal Bullet: {bullet}",
    ),
])

_ats_chain = _ats_prompt | get_structured_llm(ATSScoreOutput)
_rewrite_chain = _rewrite_prompt | get_structured_llm(RewriteBulletOutput)

_improve_prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        "As an expert resume writer, improve the following {type} description. "
        "Make it more impactful, quantifiable, and aligned with industry standards. "
        "Use action verbs, include metrics where possible, highlight technical skills, "
        "and focus on achievements over responsibilities. Return a single concise paragraph.",
    ),
    ("human", "Current content:\n{current}"),
])
_improve_chain = _improve_prompt | get_structured_llm(ImproveDescriptionOutput)


def score_resume(req: ATSScoreRequest) -> ATSScoreOutput:
    return _ats_chain.invoke({
        "targetRole": req.targetRole or "Software Engineer",
        "personalInfo": req.personalInfo,
        "summary": req.summary or "None provided",
        "experience": req.experience,
        "education": req.education,
        "skills": req.skills,
        "projects": req.projects,
        "certifications": req.certifications,
    })


def rewrite_bullet(req: RewriteBulletRequest) -> RewriteBulletOutput:
    return _rewrite_chain.invoke({
        "role": req.role or "Software Engineer",
        "company": req.company or "the company",
        "bullet": req.bullet,
    })


def improve_description(req: ImproveDescriptionRequest) -> ImproveDescriptionOutput:
    return _improve_chain.invoke({
        "type": req.type or "experience",
        "current": req.current,
    })

