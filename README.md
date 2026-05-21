# NJ Resume Lab - AI Frontend Client

NJ Resume Lab Frontend is a premium, high-fidelity React Single Page Application (SPA) built using **React 19**, **Vite**, **TypeScript**, and styled with **Tailwind CSS v4**. It features a modern, 3D glassmorphic dark-mode design equipped with glowing interactive micro-animations.

The application’s asynchronous upload and real-time chat flows are fully orchestrated using **XState (finite state machines)**, guaranteeing a bulletproof user interface with zero race conditions, transparent state transitions, and robust error recovery.

---

## 🚀 Key Engineering Features
* **State Machine Orchestrated UI**: Core asynchronous pathways—including multi-stage file uploads and real-time LLM chats—are powered by **XState v5**. State charts enforce deterministic UI behaviors and make UI error recovery fully trackable.
* **Ambient 3D Glassmorphic Interface**: Custom dark-mode design styled using Tailwind CSS v4, dynamic CSS mesh gradients, and active glowing hover effects.
* **Interactive AI Copilot Panel**: A floating glassmorphic chat overlay that enables candidates and recruiters to query experiences contained in the candidate's resume, powered by a real-time message stream.
* **ATS Compatibility Visualizations**: A comprehensive scoring dashboard mapping out aggregate compatibility, highlighting gap skills, and outlining AI-suggested optimization paths.
* **Seamless Auth0 Authorization**: Out-of-the-box user login, sign-ups, and session management using `@auth0/auth0-react`. JWT tokens are silently retrieved and injected into Axios interceptors automatically.
* **Bulletproof Router Rewrites**: Shipping with a pre-configured `vercel.json` rewrite rule to route all subdirectory page refreshes back to `index.html`, eliminating the common React SPA `404 Not Found` refresh issue in production.

---

## 🛠️ Technology Stack
* **Build Tool**: Vite
* **Frontend Framework**: React 19
* **Programming Language**: TypeScript
* **State Management & State Charts**: `xstate` & `@xstate/react` (v5)
* **Styling**: Tailwind CSS v4
* **Identity Management**: `@auth0/auth0-react`
* **Form Validation**: `react-hook-form`
* **Routing**: `react-router-dom` (v7)
* **HTTP Client**: Axios (with custom authentication interceptors)
* **Icons**: `lucide-react`

---

## ⚙️ Finite State Charts (XState)

To guarantee software reliability, two core state machines orchestrate major interactive sections:

### 1. Resume Upload State Machine (`uploadMachine.ts`)
```text
           [ SELECT_FILE ]
  ( idle ) ───────────────> ( ready )
     ▲                         │
     │                         │ [ UPLOAD ]
     │ [ RESET ]               ▼
     └───────────────────── ( uploading ) ───[ Invoke uploadService ]───┐
                               │                                        │
                               ▼ [ onError ]                            ▼ [ onDone]
                            ( error )                                ( success )
```
* **idle**: Waiting for the candidate to drop or browse a PDF resume.
* **ready**: File is validated and staged in React memory.
* **uploading**: Triggering a multipart upload with Axios.
* **success**: File processed, parsed, and logged successfully.
* **error**: Safe UI fallback with clear retry buttons.

### 2. Copilot Chat State Machine (`chatMachine.ts`)
* Orchestrates conversation state (loading indicators, user messages, agent responses, backend calls, and retry-on-failure protocols) for the floating resume discussion copilot.

---

## 📦 Directory Structure
```text
frontend/
├── public/                    # Static assets & public logo
├── src/
│   ├── assets/                # Icons & styles
│   ├── components/
│   │   ├── AnimatedBackground.tsx # Sleek 3D glowing meshes
│   │   ├── Layout.tsx         # Sidebar navigation and container wraps
│   │   └── ResumeChatbot.tsx  # Floating glassmorphic chatbot interface
│   ├── machines/
│   │   ├── chatMachine.ts     # XState v5 configuration for Copilot chatbot
│   │   └── uploadMachine.ts   # XState v5 configuration for resume uploading
│   ├── pages/
│   │   ├── Dashboard.tsx      # Main dashboard displaying uploaded resumes and jobs
│   │   ├── JobEntry.tsx       # Target job posting CRUD and tracking form
│   │   ├── MatchResults.tsx   # Scoring details, missing skills list, and interview prep
│   │   └── ProfileSettings.tsx# Candidate profile details and sync configurations
│   ├── services/
│   │   └── api.ts             # Axios client with automated Auth0 JWT token interceptors
│   ├── App.tsx                # Auth0 wrappers, routing paths, and landing login screens
│   ├── index.css              # Custom Tailwind CSS v4 setup and premium globals
│   └── main.tsx               # Client bootstrap mounting
├── vercel.json                # Vercel SPA routing rewrite configurations
├── vite.config.ts             # Vite build options & Tailwind CSS plugins
├── tsconfig.json              # TypeScript compilation specifications
└── package.json               # Package dependencies & scripts
```

---

## 🔧 Installation & Local Setup

1. **Clone and Navigate**:
   ```bash
   cd frontend
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Create a `.env` file in the root of the `/frontend` directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_AUTH0_DOMAIN=your-auth0-domain.us.auth0.com
   VITE_AUTH0_CLIENT_ID=your_auth0_client_id
   VITE_AUTH0_AUDIENCE=jobmatcher-api
   ```
4. **Run Development Server**:
   ```bash
   npm run dev
   ```
5. **Compile Production Bundle**:
   ```bash
   npm run build
   ```

---

## ☁️ Deployment (Vercel)
1. Set the **Root Directory** setting to `frontend`.
2. Vercel automatically detects the **Vite** preset and applies standard compile options.
3. Configure the **Environment Variables** in Vercel:
   * `VITE_API_BASE_URL` ➡️ `https://your-render-backend-url.onrender.com/api`
   * `VITE_AUTH0_DOMAIN` ➡️ `your-auth0-domain.us.auth0.com`
   * `VITE_AUTH0_CLIENT_ID` ➡️ `your_auth0_client_id`
   * `VITE_AUTH0_AUDIENCE` ➡️ `jobmatcher-api`
4. Click **Deploy**. Vercel will build and launch your client Single Page App.
5. In your Auth0 settings dashboard, make sure to add your live Vercel URL (e.g. `https://your-app.vercel.app`) to:
   * **Allowed Callback URLs**
   * **Allowed Logout URLs**
   * **Allowed Web Origins**
