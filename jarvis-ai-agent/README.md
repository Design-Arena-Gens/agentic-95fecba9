# J.A.R.V.I.S. - Personal Voice AI Agent

Your intelligent e-commerce catalog management assistant for Amazon, Flipkart, Meesho, and Myntra.

## 🚀 Live Demo

**Access your deployed app:** https://agentic-95fecba9.vercel.app

## ✨ Features

- 🎤 **Voice Interaction**: Talk to J.A.R.V.I.S. using voice commands (Web Speech API)
- 🗣️ **Text-to-Speech**: J.A.R.V.I.S. responds with voice
- 📊 **Catalog Management**: Upload CSV, Excel, or JSON catalog sheets
- 🤖 **AI-Powered**: Uses OpenAI GPT to process and fill catalog data
- 🛒 **Multi-Platform**: Supports Amazon, Flipkart, Meesho, and Myntra
- 📝 **Raw Data Processing**: Paste raw product data and let AI structure it
- 💾 **Export**: Download updated catalogs as JSON

## 🎯 How to Use

1. **Upload Your Catalog Sheet**
   - Click "Upload Catalog" button
   - Support formats: CSV, Excel (.xlsx, .xls), JSON

2. **Provide Raw Data**
   - Paste unstructured product information in the Raw Data Input box
   - This serves as reference for the AI to fill your catalog

3. **Voice Commands** (Examples)
   - "Fill the catalog with this data"
   - "Update product titles for Amazon"
   - "Optimize descriptions for Flipkart"
   - "Add product attributes from raw data"
   - "Help me with daily tasks"

4. **Type Commands**
   - You can also type commands instead of using voice

5. **Download Results**
   - Click "Download Updated" to save your processed catalog

## 🔧 Configuration

### OpenAI API Key

Add your OpenAI API key to `.env.local`:

```env
OPENAI_API_KEY=your_api_key_here
```

For the deployed Vercel app, set the environment variable in Vercel dashboard:
1. Go to your project on Vercel
2. Settings → Environment Variables
3. Add `OPENAI_API_KEY` with your key

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Visit `http://localhost:3000`

## 📦 Technologies

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **OpenAI API** - AI processing
- **Web Speech API** - Voice recognition and synthesis
- **XLSX** - Excel file processing
- **React Icons** - UI icons

## 🌐 Browser Support

Voice features require:
- Chrome/Edge (recommended)
- Safari (partial support)
- Firefox (limited support)

## 📋 Sample Catalog Format

```json
[
  {
    "sku": "PROD-001",
    "title": "Product Name",
    "description": "Product description",
    "price": 999,
    "category": "Electronics",
    "brand": "Brand Name",
    "platform": "amazon",
    "size": "M",
    "color": "Blue",
    "material": "Cotton",
    "stock": 100
  }
]
```

## 🎨 Features in Detail

### Voice Recognition
J.A.R.V.I.S. uses the Web Speech API to recognize your voice commands in real-time.

### AI Processing
Commands are processed by OpenAI's GPT model, which understands context and can:
- Extract product information from raw data
- Format titles and descriptions for specific platforms
- Suggest improvements and optimizations
- Fill missing catalog fields intelligently

### Platform-Specific Optimization
J.A.R.V.I.S. knows the requirements for:
- **Amazon**: Detailed titles, keyword optimization
- **Flipkart**: Clear specifications, competitive pricing
- **Meesho**: Value-focused descriptions
- **Myntra**: Fashion-focused attributes

## 🔒 Security

- API keys should be kept secure in environment variables
- Never commit `.env.local` to version control
- Use Vercel's environment variable system for production

## 📞 Support

For issues or questions, visit the GitHub repository or contact support.

---

**Powered by OpenAI & Vercel**
