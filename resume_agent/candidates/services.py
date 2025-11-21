import os

import docx
import pypdf
from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
from pydantic import BaseModel, Field

def extract_text_from_file(file):
    """Extracts text from PDF or DOCX file."""
    # Ensure we always read from the start of the uploaded file
    try:
        file.seek(0)
    except Exception:
        pass

    file_ext = os.path.splitext(file.name)[1].lower()
    text = ""
    try:
        if file_ext == '.pdf':
            pdf_reader = pypdf.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text()
        elif file_ext == '.docx':
            doc = docx.Document(file)
            for para in doc.paragraphs:
                text += para.text + "\n"
        else:
            # Fallback for text files
            text = file.read().decode('utf-8', errors='ignore')
    except Exception as e:
        print(f"Error extracting text: {e}")
        return ""
    finally:
        try:
            file.seek(0)
        except Exception:
            # If the file isn't seekable we just leave it as-is
            pass
    return text

class ResumeData(BaseModel):
    name: str = Field(description="Candidate's full name")
    email: str = Field(description="Candidate's email address")
    phone: str = Field(description="Candidate's phone number")
    company: str = Field(description="Current or most recent company")
    designation: str = Field(description="Current or most recent designation/job title")
    skills: str = Field(description="List of technical skills, comma separated")
    confidence_scores: dict[str, int] = Field(
        description="Confidence score (0-100) for each extracted field: name, email, phone, company, designation, skills"
    )

def parse_resume_with_llm(text):
    """Parses resume text using LLM to extract structured data with confidence scores."""
    parser = PydanticOutputParser(pydantic_object=ResumeData)
    
    prompt = PromptTemplate(
        template="""Extract the following information from the resume text.
        For each field, estimate a confidence score (0-100) based on how clearly the information is present.
        
        {format_instructions}
        
        Resume Text:
        {text}""",
        input_variables=["text"],
        partial_variables={"format_instructions": parser.get_format_instructions()}
    )

    llm = ChatOpenAI(temperature=0, model_name="gpt-4o-mini")
    
    # LCEL Chain: Prompt | LLM | Parser
    chain = prompt | llm | parser
    
    try:
        parsed_output = chain.invoke({"text": text})
        return parsed_output.dict()
    except Exception as e:
        print(f"LLM parsing error: {e}")
        return {}

def generate_document_request(candidate):
    """Generates a personalized document request message."""
    llm = ChatOpenAI(temperature=0.7, model_name="gpt-4o-mini")

    prompt = PromptTemplate(
        template="""You are an HR assistant. Write a polite and professional email/message to {name} requesting them to upload their PAN card and Aadhaar card for background verification.
        Mention their current role as {designation} at {company} to make it personalized.
        Keep it concise.""",
        input_variables=["name", "designation", "company"],
    )

    try:
        message = llm.invoke(
            prompt.format(
                name=candidate.name or "Candidate",
                designation=candidate.designation or "their current role",
                company=candidate.company or "your organization",
            )
        )
        return message.content
    except Exception as exc:  # noqa: BLE001 - logged for debugging visibility
        print(f"Document request generation failed: {exc}")
        return (
            f"Hi {candidate.name or 'there'}, please upload your PAN and Aadhaar "
            "for verification. Reply to this message with the documents or upload via the provided link."
        )
