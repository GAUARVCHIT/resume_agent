import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch, MagicMock
from .models import Candidate, DocumentRequest
from django.core.files.uploadedfile import SimpleUploadedFile

from resume_agent.users.models import User

@pytest.mark.django_db
class TestCandidates:
    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='password')
        self.client.force_authenticate(user=self.user)

    @patch('resume_agent.candidates.views.extract_text_from_file')
    @patch('resume_agent.candidates.views.parse_resume_with_llm')
    def test_upload_resume(self, mock_parse, mock_extract):
        mock_extract.return_value = "Sample Resume Text"
        mock_parse.return_value = {
            "name": "John Doe",
            "email": "john@example.com",
            "phone": "1234567890",
            "company": "Acme Corp",
            "designation": "Software Engineer",
            "skills": "Python, Django"
        }

        url = reverse('upload-resume')
        file_content = b"dummy content"
        file = SimpleUploadedFile("resume.pdf", file_content, content_type="application/pdf")
        
        response = self.client.post(url, {'resume': file}, format='multipart')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == "John Doe"
        assert Candidate.objects.count() == 1

    def test_list_candidates(self):
        Candidate.objects.create(name="Alice", email="alice@example.com")
        Candidate.objects.create(name="Bob", email="bob@example.com")
        
        url = reverse('list-candidates')
        response = self.client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 2

    @patch('resume_agent.candidates.views.generate_document_request')
    def test_request_documents(self, mock_generate):
        candidate = Candidate.objects.create(name="Alice", email="alice@example.com", phone="1112223333")
        mock_generate.return_value = "Please upload documents."

        url = reverse('request-documents', args=[candidate.id])
        response = self.client.post(url, {"channel": "email"})

        assert response.status_code == status.HTTP_200_OK
        assert response.data['generated_request_content'] == "Please upload documents."
        assert DocumentRequest.objects.count() == 1
        log = DocumentRequest.objects.first()
        assert log.channel == DocumentRequest.Channel.EMAIL
        assert log.contact_value == candidate.email

    def test_submit_documents(self):
        candidate = Candidate.objects.create(name="Alice", email="alice@example.com")
        url = reverse('submit-documents', args=[candidate.id])
        
        file_content = b"image content"
        file = SimpleUploadedFile("pan.jpg", file_content, content_type="image/jpeg")
        
        data = {
            'file': file,
            'document_type': 'PAN'
        }
        
        response = self.client.post(url, data, format='multipart')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert candidate.documents.count() == 1
        assert candidate.documents.first().document_type == 'PAN'
