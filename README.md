# Exam Crafter

AI-powered exam question paper generator with OpenRouter API integration.

## Features

- 🤖 **AI-Powered Question Generation** using OpenRouter API
- 📄 **PDF Text Extraction** for generating questions from documents
- 📝 **Multiple Input Methods**: Topic, PDF Upload, or Paragraph text
- 🎨 **Modern UI** with smooth animations and responsive design
- 💾 **Local Storage** for question paper history
- 📋 **PDF Export** functionality
- 🔐 **Secure API Key Management**

## Development Setup

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd exam-crafter
   ```

2. Install dependencies for both frontend and backend:
   ```bash
   npm run install:all
   ```

3. Set up environment variables:
   - Create a `.env` file in the `backend/` directory
   - Add your OpenRouter API key and other configurations:

   ```
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   OPENROUTER_MODEL=anthropic/claude-3-sonnet-20240229
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   PORT=3000
   ```

4. Start the development servers:
   ```bash
   npm run dev
   ```

### Running the Application

There are two ways to run the application:

**Option 1: Full Development Mode (Recommended)**
```bash
npm run dev
```
This runs both frontend (Vite) and backend servers concurrently.

**Option 2: Separate Servers**
- Frontend only: `npm run frontend:dev`
- Backend only: `npm run backend:dev`

The application will be available at `http://localhost:8000`.

### Available Scripts

- `npm run dev` - Start development server with Vite
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run serve` - Alternative serve command using serve package

### Project Structure

```
Exam Crafter/
├── index.html              # Home page
├── generate.html            # Question generation page
├── my-papers.html           # Papers history page
├── contact.html             # Contact page
├── style.css               # Main stylesheet
├── script.js               # Common JavaScript
├── generate.js             # Question generation logic
├── my-papers.js            # Papers management
├── contact.js              # Contact form logic
├── config.js               # Environment configuration
├── openrouter-api.js       # OpenRouter API integration
├── pdf-processor.js        # PDF text extraction
├── enhanced-interactions.js # UI interactions
├── .env                    # Environment variables (git-ignored)
├── package.json            # NPM configuration
├── vite.config.js          # Vite configuration
└── assets/                 # Static assets
```

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Build Tool**: Vite
- **AI API**: OpenRouter
- **PDF Processing**: PDF.js
- **PDF Generation**: jsPDF
- **Development Server**: Vite Dev Server

## Features Overview

### Question Generation Methods

1. **Topic-based**: Enter any topic and generate relevant questions
2. **PDF-based**: Upload PDF documents and extract questions from content
3. **Paragraph-based**: Paste text content and generate questions

### Question Types

- Multiple Choice Questions (MCQ)
- Descriptive Questions
- Mixed question papers

### Difficulty Levels

- Easy
- Medium
- Hard
- Mixed levels

## Environment Variables

The application supports the following environment variables in the backend `.env` file:

- `JWT_SECRET` - Secret key for JWT token generation (required)
- `PORT` - Port for the backend server (default: 3000)
- `OPENROUTER_API_KEY` - Your OpenRouter API key (for backend processing)
- `OPENROUTER_BASE_URL` - API base URL (default: https://openrouter.ai/api/v1)
- `OPENROUTER_MODEL` - AI model to use (default: anthropic/claude-3-sonnet-20240229)

For the frontend, create a `.env` file in the `frontend/` directory with variables prefixed with `VITE_`:

- `VITE_OPENROUTER_API_KEY` - Your OpenRouter API key
- `VITE_OPENROUTER_BASE_URL` - API base URL
- `VITE_OPENROUTER_MODEL` - AI model to use
- `VITE_DEBUG_MODE` - Enable debug logging (true/false)

⚠️ **Important Security Note:** Never commit actual API keys to version control. The .gitignore file will exclude .env files from being committed.

## Production Build

To build for production:

```bash
npm run build
```

This creates an optimized build in the `dist/` directory ready for deployment.

## Browser Support

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## License

MIT License - see LICENSE file for details.