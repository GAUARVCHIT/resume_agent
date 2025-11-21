from django.urls import path
from .views import (
    UploadResumeView, 
    CandidateListView, 
    CandidateDetailView, 
    RequestDocumentsView, 
    SubmitDocumentsView
)

urlpatterns = [
    path('candidates/upload', UploadResumeView.as_view(), name='upload-resume'),
    path('candidates', CandidateListView.as_view(), name='list-candidates'),
    path('candidates/<int:id>', CandidateDetailView.as_view(), name='candidate-detail'),
    path('candidates/<int:id>/request-documents', RequestDocumentsView.as_view(), name='request-documents'),
    path('candidates/<int:id>/submit-documents', SubmitDocumentsView.as_view(), name='submit-documents'),
]
