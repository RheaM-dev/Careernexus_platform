# CareerNexus — Unified Internship & Career Management Platform

## 1. System Architecture
```mermaid
graph TD
    Client[React + Tailwind Frontend] --> Auth[Auth & RBAC Layer]
    Auth --> StudentView[Student Dashboard & AI Resume Matcher]
    Auth --> AdminView[Admin Opportunity Management]
    StudentView --> StateStore[(Client/REST State & Document Store)]
    AdminView --> StateStore
    StudentView --> AIEngine[AI Skill Extraction & Match Scorer]