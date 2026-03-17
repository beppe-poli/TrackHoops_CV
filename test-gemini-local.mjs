/**
 * Test Gemini analysis on a local video file using gemini-2.5-flash-lite
 * Usage: node test-gemini-local.mjs <video_path> <api_key>
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GoogleAIFileManager } from '@google/generative-ai/server';
import { writeFileSync } from 'fs';

const [, , videoPath, apiKey] = process.argv;
if (!videoPath || !apiKey) { 
  console.error('Usage: node test-gemini-local.mjs <video_path> <api_key>'); 
  process.exit(1); 
}

const fileManager = new GoogleAIFileManager(apiKey);
const genAI = new GoogleGenerativeAI(apiKey);

async function run() {
  process.stdout.write(`📤 Uploading '${videoPath}' to Gemini...\n`);
  
  const uploadResult = await fileManager.uploadFile(videoPath, {
    mimeType: "video/mp4",
    displayName: "Test Video",
  });
  
  let file = await fileManager.getFile(uploadResult.file.name);
  process.stdout.write(`⏳ Waiting for video processing (state: ${file.state}) `);
  
  while (file.state === "PROCESSING") {
    process.stdout.write('.');
    await new Promise(r => setTimeout(r, 3000));
    file = await fileManager.getFile(uploadResult.file.name);
  }
  
  if (file.state === "FAILED") {
    process.stdout.write('\n❌ Video processing failed within Gemini.\n');
    process.exit(1);
  }

  process.stdout.write('\n✅ Video processed! Analyzing with gemini-2.5-flash...\n');
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash', generationConfig: { temperature: 0.1 } });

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

  const result = await model.generateContent([
    { fileData: { mimeType: uploadResult.file.mimeType, fileUri: uploadResult.file.uri } },
    { text: prompt },
  ]);

  const text = result.response.text().trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const metrics = jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: text };

  writeFileSync('gemini-local-result.json', JSON.stringify(metrics, null, 2), 'utf8');
  process.stdout.write('✅ Done! Detailed play-by-play saved to gemini-local-result.json\n');
  
  // Cleanup file from Gemini servers
  await fileManager.deleteFile(uploadResult.file.name);
  process.stdout.write('🧹 Cleaned up video from Gemini servers.\n');
}

run().catch(err => {
  console.error('\n❌ ERROR:', err.message);
  process.exit(1);
});
