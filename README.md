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

1. Clone or download the project
2. Navigate to the project directory:
   ```bash
   cd "c:\Users\addit\OneDrive\Desktop\Exam Crafter"
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Configure your OpenRouter API key in the `.env` file:
   ```
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   OPENROUTER_MODEL=anthropic/claude-3-sonnet-20240229
   ```

### Development Server

Run the development server:
```bash
npm run dev
```

This will start Vite development server at `http://localhost:8000` with:
- Hot module replacement
- Fast refresh
- Automatic browser opening
- Real-time error overlay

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

The application supports the following environment variables:

- `OPENROUTER_API_KEY` - Your OpenRouter API key
- `OPENROUTER_BASE_URL` - API base URL (default: https://openrouter.ai/api/v1)
- `OPENROUTER_MODEL` - AI model to use (default: anthropic/claude-3-sonnet-20240229)
- `DEBUG_MODE` - Enable debug logging (default: false)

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