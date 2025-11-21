from django.db import models
from django.utils.translation import gettext_lazy as _


class Candidate(models.Model):
    name = models.CharField(_("Name"), max_length=255, blank=True)
    email = models.EmailField(_("Email"), blank=True)
    phone = models.CharField(_("Phone"), max_length=50, blank=True)
    company = models.CharField(_("Company"), max_length=255, blank=True)
    designation = models.CharField(_("Designation"), max_length=255, blank=True)
    skills = models.TextField(_("Skills"), blank=True)
    resume_file = models.FileField(_("Resume"), upload_to="resumes/")
    extraction_data = models.JSONField(_("Extraction Data"), default=dict, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name or self.email or str(self.id)


class Document(models.Model):
    class DocumentType(models.TextChoices):
        PAN = "PAN", _("PAN Card")
        AADHAAR = "AADHAAR", _("Aadhaar Card")

    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, related_name="documents")
    document_type = models.CharField(max_length=20, choices=DocumentType.choices)
    file = models.ImageField(upload_to="documents/")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.document_type} - {self.candidate}"


class DocumentRequest(models.Model):
    class Channel(models.TextChoices):
        EMAIL = "EMAIL", _("Email")
        SMS = "SMS", _("SMS")
        UNKNOWN = "UNKNOWN", _("Unknown")

    candidate = models.ForeignKey(
        Candidate, on_delete=models.CASCADE, related_name="document_requests"
    )
    channel = models.CharField(
        max_length=20, choices=Channel.choices, default=Channel.UNKNOWN
    )
    contact_value = models.CharField(_("Destination"), max_length=255, blank=True)
    message = models.TextField(_("Request Message"))
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.channel} request for {self.candidate}"
