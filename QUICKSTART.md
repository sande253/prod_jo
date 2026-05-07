# Fragrance Studio - Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure API Key

Add your Groq API key to `.env`:

```bash
GROQ_API_KEY=gsk_your_actual_key_here
```

Get your free API key at: https://console.groq.com

### 3. Run the Server

```bash
python app.py
```

Open your browser to: **http://localhost:3000**

---

## 📖 How to Use

### Phase 1: Inspiration
1. Edit the fragrance name by clicking it
2. Describe your mood or inspiration
3. Select trending accords
4. Click "Generate Olfactive Profile" for AI analysis
5. Try "Surprise me" for random inspiration

### Phase 2: Ingredients
1. Search for ingredients in the search bar
2. Click "Add to formula" on ingredients you like
3. Use "AI Pairing Engine" for smart suggestions
4. Watch the formula tray appear at the bottom

### Phase 3: Notes Pyramid
1. Drag ingredients between Top/Heart/Base layers
2. Check your balance score (aim for 85+)
3. Click "Analyze Pyramid" for AI critique
4. Fix any warnings shown

### Phase 4: Formula Balance
1. Adjust percentage sliders for each ingredient
2. Keep total at 95-100%
3. Watch the donut chart update live
4. Select a carrier solvent
5. Try "Optimize for Longevity"

### Phase 5: Concentration
1. Choose: Parfum, EDP, EDT, or EDC
2. Enter batch size in calculator
3. Review cost breakdown and margins

### Phase 6: Bottle Design
1. Select a brand tone
2. Choose a bottle style
3. Pick a color palette
4. Click "Generate Label Concept"
5. Edit the generated label fields
6. Preview your complete design

### Phase 7: Sourcing
1. Browse manufacturers, suppliers, distributors
2. Click "AI Outreach" on any supplier
3. Get Email, WhatsApp, and LinkedIn messages
4. Copy or open directly in apps
5. Generate sample request emails
6. Export your complete formula sheet

---

## 💬 AI Assistant

The sidebar assistant is always available:

- **Quick chips**: Click suggested prompts for instant help
- **Chat**: Ask anything about perfumery
- **Context-aware**: Knows your current phase and formula
- **Streaming**: Responses appear in real-time

---

## 💾 Session Management

- **Auto-save**: Your work saves automatically
- **Restore**: Reload the page to continue where you left off
- **Export**: Download your formula as a .txt file anytime

---

## 🎨 Features Highlights

✨ **AI-Powered**
- Olfactive profile generation
- Ingredient pairing suggestions
- Pyramid analysis
- Formula optimization
- Label concept creation
- Supplier outreach (3 channels)

🎯 **Interactive**
- Drag-and-drop pyramid
- Real-time sliders
- Canvas visualizations
- Live previews

📊 **Professional**
- IFRA compliance checking
- Batch cost calculator
- Balance scoring
- Export functionality

---

## 🔧 Troubleshooting

**"API Key Missing" error?**
- Check your `.env` file has `GROQ_API_KEY=...`
- Restart the Flask server after adding the key

**Phases not loading?**
- Check browser console for errors
- Ensure all files are in correct directories
- Try hard refresh (Ctrl+Shift+R)

**AI not responding?**
- Verify your Groq API key is valid
- Check you have internet connection
- Look for error messages in the chat

---

## 📱 Mobile Support

The app is fully responsive:
- Sidebar collapses on mobile
- Grids stack vertically
- Touch-friendly interactions
- Optimized for tablets

---

## 🎓 Tips for Best Results

1. **Start with inspiration**: A clear vision helps AI generate better suggestions
2. **Balance your pyramid**: Aim for 20% top, 50% heart, 30% base
3. **Watch IFRA limits**: Keep individual ingredients under 25%
4. **Use AI strategically**: Ask specific questions for better answers
5. **Save often**: Click the save button in navbar to manually save

---

## 🌟 Enjoy Creating!

You now have a complete fragrance formulation studio at your fingertips. Experiment, iterate, and create something beautiful!

For questions or issues, check the PROJECT_STATUS.md file for technical details.
