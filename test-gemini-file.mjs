/**
 * Test Gemini analysis — writes clean JSON output to file to avoid terminal encoding issues
 * Usage: node test-gemini-file.mjs <youtube_url> <api_key>
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import { writeFileSync } from 'fs';

const [, , videoUrl, apiKey] = process.argv;
if (!videoUrl || !apiKey) { console.error('Usage: node test-gemini-file.mjs <url> <key>'); process.exit(1); }

process.stdout.write('Analyzing with Gemini 2.5 Flash...\n');

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

const prompt = `You are a meticulous basketball training analyst AI. Watch this basketball training video very carefully.

I need a precise play-by-play log of EVERY single shot attempt in the video.

Respond ONLY with valid JSON in this exact format:
{
  "totalShots": <number>,
  "shotsMade": <number>,
  "shootingPercentage": <number>,
  "shots": [
    {
      "time": "<MM:SS format, exact timestamp when the ball leaves the hand>",
      "result": "<'made' or 'missed'>",
      "type": "<'free_throw', 'three_pointer', 'mid_range', 'layup', 'dunk'>"
    }
  ]
}`;

try {
  const result = await model.generateContent([
    { fileData: { mimeType: 'video/mp4', fileUri: videoUrl } },
    { text: prompt },
  ]);

  const text = result.response.text().trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const metrics = jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: text };

  const output = JSON.stringify(metrics, null, 2);
  writeFileSync('gemini-result.json', output, 'utf8');
  process.stdout.write('Done! Result saved to gemini-result.json\n');
  process.stdout.write(output + '\n');
} catch (err) {
  process.stdout.write('ERROR: ' + err.message + '\n');
  process.exit(1);
}
