from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404
from .models import Candidate, Document, DocumentRequest
from .serializers import CandidateSerializer, DocumentSerializer
from .services import extract_text_from_file, parse_resume_with_llm, generate_document_request

class UploadResumeView(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        file_obj = request.FILES.get('resume')
        if not file_obj:
            return Response({"error": "No resume file provided"}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Extract text
        text = extract_text_from_file(file_obj)
        if not text:
            return Response({"error": "Failed to extract text from file"}, status=status.HTTP_400_BAD_REQUEST)

        # Reset pointer so the original file content is persisted when saving to storage
        file_obj.seek(0)

        # 2. Parse with LLM
        extracted_data = parse_resume_with_llm(text)
        
        # 3. Create Candidate
        # We save the file as well
        candidate = Candidate(
            resume_file=file_obj,
            name=extracted_data.get('name', ''),
            email=extracted_data.get('email', ''),
            phone=extracted_data.get('phone', ''),
            company=extracted_data.get('company', ''),
            designation=extracted_data.get('designation', ''),
            skills=extracted_data.get('skills', ''),
            extraction_data=extracted_data
        )
        candidate.save()

        serializer = CandidateSerializer(candidate)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class CandidateListView(generics.ListAPIView):
    queryset = Candidate.objects.all()
    serializer_class = CandidateSerializer

class CandidateDetailView(generics.RetrieveAPIView):
    queryset = Candidate.objects.all()
    serializer_class = CandidateSerializer
    lookup_field = 'id'

class RequestDocumentsView(APIView):
    def post(self, request, id):
        candidate = get_object_or_404(Candidate, id=id)

        preferred_channel = (request.data.get("channel") or "").upper()
        channel = DocumentRequest.Channel.UNKNOWN
        contact_value = ""

        if preferred_channel in {"EMAIL", DocumentRequest.Channel.EMAIL} and candidate.email:
            channel = DocumentRequest.Channel.EMAIL
            contact_value = candidate.email
        elif preferred_channel in {"SMS", "PHONE", DocumentRequest.Channel.SMS} and candidate.phone:
            channel = DocumentRequest.Channel.SMS
            contact_value = candidate.phone
        else:
            if candidate.email:
                channel = DocumentRequest.Channel.EMAIL
                contact_value = candidate.email
            elif candidate.phone:
                channel = DocumentRequest.Channel.SMS
                contact_value = candidate.phone

        # Trigger Agent
        message = generate_document_request(candidate)

        request_log = DocumentRequest.objects.create(
            candidate=candidate,
            channel=channel,
            contact_value=contact_value,
            message=message,
        )

        # In a real app, we would send this via email/SMS.
        return Response(
            {
                "message": "Document request generated successfully",
                "candidate_id": candidate.id,
                "generated_request_content": message,
                "channel": channel,
                "contact_value": contact_value,
                "request_log_id": request_log.id,
            },
            status=status.HTTP_200_OK,
        )

class SubmitDocumentsView(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, id):
        candidate = get_object_or_404(Candidate, id=id)
        
        # Expecting 'file' and 'document_type'
        file_obj = request.FILES.get('file')
        doc_type = request.data.get('document_type')

        if not file_obj or not doc_type:
            return Response({"error": "File and document_type are required"}, status=status.HTTP_400_BAD_REQUEST)

        if doc_type not in [Document.DocumentType.PAN, Document.DocumentType.AADHAAR]:
            return Response({"error": "Invalid document type. Must be PAN or AADHAAR"}, status=status.HTTP_400_BAD_REQUEST)

        document = Document.objects.create(
            candidate=candidate,
            document_type=doc_type,
            file=file_obj
        )

        serializer = DocumentSerializer(document)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
