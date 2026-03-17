// List available Gemini models for this API key
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.argv[2];
if (!apiKey) { console.error('Usage: node list-models.mjs <api_key>'); process.exit(1); }

const genAI = new GoogleGenerativeAI(apiKey);
const models = await genAI.listModels();
console.log('\n✅ Available models:\n');
for await (const m of models) {
  if (m.supportedGenerationMethods?.includes('generateContent')) {
    console.log(`  • ${m.name}  (${m.displayName})`);
  }
}
