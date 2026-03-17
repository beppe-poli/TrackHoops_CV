/**
 * TrackHoops — Gemini Video Analysis Test Script
 * 
 * Usage:
 *   node test-gemini.mjs <youtube_url> <gemini_api_key>
 * 
 * Example:
 *   node test-gemini.mjs "https://www.youtube.com/watch?v=abc123" "AIza..."
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

const [, , videoUrl, apiKey] = process.argv;

if (!videoUrl || !apiKey) {
  console.error('\n❌ Usage: node test-gemini.mjs <youtube_url> <gemini_api_key>\n');
  process.exit(1);
}

console.log('\n🏀 TrackHoops — Gemini Video Analysis Test');
console.log('━'.repeat(50));
console.log(`📹 Video: ${videoUrl}`);
console.log('🤖 Model: gemini-2.5-flash');
console.log('⏳ Analyzing... (may take 20-60 seconds for YouTube)\n');

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

const prompt = `You are a basketball training analyst AI. Watch this basketball video carefully.

Analyze and count:
1. Total shot attempts (every time the player shoots toward the basket)
2. Shots made (successful baskets)
3. Calculate shooting percentage

Also identify:
- Type of training (free throws, three-pointers, mid-range, mixed drills, 1v1, etc.)
- Any notable moments (streaks, consecutive makes, specific moves)
- Approximate training duration if visible

IMPORTANT: Respond ONLY with a valid JSON object in this exact format, no other text:
{
  "totalShots": <number>,
  "shotsMade": <number>,
  "shootingPercentage": <number, one decimal>,
  "trainingType": "<string>",
  "highlights": "<brief description of notable moments in English or Italian>",
  "durationEstimate": "<e.g. '5 minutes' or 'unknown'>",
  "confidenceScore": <number 0-1>,
  "notes": "<any other observations about the training>"
}`;

try {
  const result = await model.generateContent([
    {
      fileData: {
        mimeType: 'video/mp4',
        fileUri: videoUrl,
      },
    },
    { text: prompt },
  ]);

  const text = result.response.text().trim();
  
  // Try to parse JSON from the response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.log('⚠️  Raw response (could not parse JSON):');
    console.log(text);
    process.exit(0);
  }

  const metrics = JSON.parse(jsonMatch[0]);

  console.log('✅ Analysis Complete!\n');
  console.log('📊 RESULTS');
  console.log('━'.repeat(50));
  console.log(`🎯 Shooting %:     ${metrics.shootingPercentage}%`);
  console.log(`🏀 Total Shots:    ${metrics.totalShots}`);
  console.log(`✓  Shots Made:     ${metrics.shotsMade}`);
  console.log(`🏋️  Training Type:  ${metrics.trainingType}`);
  console.log(`⏱️  Duration:       ${metrics.durationEstimate}`);
  console.log(`✨ Highlights:     ${metrics.highlights}`);
  console.log(`📝 Notes:          ${metrics.notes}`);
  console.log(`🎰 Confidence:     ${Math.round(metrics.confidenceScore * 100)}%`);
  console.log('\n━'.repeat(50));
  console.log('📦 Raw JSON output:');
  console.log(JSON.stringify(metrics, null, 2));

} catch (err) {
  console.error('❌ Error during analysis:');
  console.error(err.message || err);
  
  if (err.message?.includes('fileUri')) {
    console.log('\n💡 Note: Gemini may not support this YouTube URL format.');
    console.log('   Try running the test with a direct video file instead.');
  }
  
  process.exit(1);
}
