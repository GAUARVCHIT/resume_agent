from rest_framework import serializers
from .models import Candidate, Document, DocumentRequest


class DocumentRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentRequest
        fields = ["id", "channel", "contact_value", "message", "created_at"]

class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['id', 'document_type', 'file', 'uploaded_at']

class CandidateSerializer(serializers.ModelSerializer):
    documents = DocumentSerializer(many=True, read_only=True)
    document_requests = DocumentRequestSerializer(many=True, read_only=True)

    class Meta:
        model = Candidate
        fields = [
            'id',
            'name',
            'email',
            'phone',
            'company',
            'designation',
            'skills',
            'resume_file',
            'extraction_data',
            'documents',
            'document_requests',
            'created_at',
        ]
