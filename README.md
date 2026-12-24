# HireMind AI

HireMind is a hiring workspace for candidates and recruiters, with a resume evidence agent, application pipeline and interview coordination.

## Start on Windows

1. Configure PostgreSQL and copy `backend/.env.example` to `backend/.env`; set the database username and password in that private file.
2. Apply the repeatable schema migration:

   ```powershell
   cd "C:\Users\khush\Downloads\HIREMIND AI\HIREMIND-AI\HireMind-Agent\backend"
   psql -U postgres -d hiremind -f schema.sql
   ```

   If `psql` is not on PATH, call the installed PostgreSQL executable directly, such as `& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -d hiremind -f schema.sql`.

3. Start the API:

   ```powershell
   python -m pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

4. In another terminal, start the web app:

   ```powershell
   cd "C:\Users\khush\Downloads\HIREMIND AI\HIREMIND-AI\HireMind-Agent\frontend"
   npm install
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) and create a candidate or recruiter account. Existing administrators can sign in. A local starter administrator is `admin@hiremind.com` / `admin123`; change it before exposing the app outside development.

For the full candidate and recruiter workflow, OpenAI option, API health checks and production configuration notes, see [AGENT-README.md](AGENT-README.md).
