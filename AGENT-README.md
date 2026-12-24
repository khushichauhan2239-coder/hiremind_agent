# HireMind Agent

HireMind supports a complete candidate and recruiter workflow. Candidates can create an account, build a profile, upload a PDF resume, browse open roles, apply and track progress. Recruiters can create roles, review applicants, advance application stages and schedule interviews. Recruiters record interview outcomes; candidates see schedules and meeting details in their portal.

## Local setup

Run PostgreSQL first, then configure the backend in PowerShell:

```powershell
cd "C:\Users\khush\Downloads\HIREMIND AI\HIREMIND-AI\HireMind-Agent\backend"
Copy-Item .env.example .env
notepad .env
```

Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD` to match your local PostgreSQL account. Keep `.env` private. Then apply the repeatable database migration:

```powershell
psql -U postgres -d hiremind -f schema.sql
```

If PowerShell says `psql` is not recognized, use the full path for the PostgreSQL installation, for example:

```powershell
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -d hiremind -f schema.sql
```

Start the backend in its terminal:

```powershell
python -m pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

In a second terminal, start the frontend:

```powershell
cd "C:\Users\khush\Downloads\HIREMIND AI\HIREMIND-AI\HireMind-Agent\frontend"
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create a candidate or recruiter account, or sign in with an existing account. The starter admin account is `admin@hiremind.com` / `admin123` if the schema inserted it and it has not been changed. Change that password before using the app outside local development.

## Workflow

1. Candidate: register, fill in the profile, upload a PDF resume, explore roles and apply.
2. Recruiter: register, publish an open job and review the Applications pipeline.
3. Recruiter: move an applicant through review and shortlist; schedule an interview from the shortlisted stage.
4. Candidate: see application progress in My applications and interview details in Interviews.
5. Recruiter: mark an interview completed or cancelled. Completed interviews move the application to Interviewed; the recruiter can then continue to Offer or Hired.

The HireMind Agent provides resume evidence and job-related interview preparation. Candidate resume matching is performed locally. Optional OpenAI job-description analysis is opt-in and sends only the job title, skills and description; candidate names and resumes are not included. OpenAI API usage can incur separate charges.

## Helpful checks

- API liveness: [http://localhost:8000/health/live](http://localhost:8000/health/live)
- API and database readiness: [http://localhost:8000/health/ready](http://localhost:8000/health/ready)
- API documentation: [http://localhost:8000/docs](http://localhost:8000/docs)

Re-run `psql -U postgres -d hiremind -f schema.sql` after pulling a code update that changes the database requirements, then restart the API. For production, use HTTPS, set `SESSION_COOKIE_SECURE=true`, configure the allowed frontend origin, replace the starter admin password and review data retention and access policies.
