/**
 * TrackHoops 2.0 — Cloud Function: Analyze Training Video with Gemini
 *
 * Triggered by a Firestore document update on /sessions/{sessionId}
 * when analysisStatus === 'analyzing'. Downloads the video from Storage,
 * sends it to Gemini 1.5 Flash for multimodal analysis, and writes
 * the extracted metrics back to Firestore.
 */

const { onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const admin = require("firebase-admin");
const { defineSecret } = require("firebase-functions/params");

admin.initializeApp();
const db = admin.firestore();
const storage = admin.storage();

// The Gemini API key is stored as a Firebase secret (never plain text)
const geminiApiKey = defineSecret("GEMINI_API_KEY");

exports.analyzeTrainingVideo = onDocumentUpdated(
  {
    document: "sessions/{sessionId}",
    secrets: [geminiApiKey],
    timeoutSeconds: 540, // 9 minutes max for long videos
    memory: "1GiB",
  },
  async (event) => {
    const before = event.data.before.data();
    const after = event.data.after.data();
    const sessionId = event.params.sessionId;

    // Only trigger when status changes TO 'analyzing'
    if (before.analysisStatus === "analyzing" || after.analysisStatus !== "analyzing") {
      return null;
    }

    console.log(`🏀 Analyzing session ${sessionId}...`);

    try {
      const videoUrl = after.rawVideoUrl;
      if (!videoUrl) {
        throw new Error("No video URL found in session document");
      }

      // Download the video from Firebase Storage into a buffer
      const bucket = storage.bucket();
      const filePath = `videos/${after.userId}/${sessionId}.mp4`;
      const file = bucket.file(filePath);
      const [buffer] = await file.download();

      console.log(`📹 Downloaded video (${(buffer.length / 1024 / 1024).toFixed(1)} MB)`);

      // Initialize Gemini
      const genAI = new GoogleGenerativeAI(geminiApiKey.value());
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      // Send the video to Gemini for analysis
      const result = await model.generateContent([
        {
          inlineData: {
            mimeType: "video/mp4",
            data: buffer.toString("base64"),
          },
        },
        {
          text: `You are a basketball training analyst AI. Analyze this basketball training video carefully.

Count the following:
1. Total shot attempts (every time the player shoots the ball toward the basket)
2. Shots made (successful baskets)
3. Calculate the shooting percentage

Also identify:
- Type of training (free throws, three-pointers, mid-range, mixed, drills, 1v1, etc.)
- Any notable moments (streaks, consecutive makes, etc.)

IMPORTANT: You MUST respond ONLY with a valid JSON object in this exact format, no other text:
{
  "totalShots": <number>,
  "shotsMade": <number>,
  "shootingPercentage": <number, rounded to 1 decimal>,
  "trainingType": "<string>",
  "highlights": "<string, brief description of notable moments in Italian>",
  "confidenceScore": <number between 0 and 1, how confident you are in the accuracy>
}`,
        },
      ]);

      const responseText = result.response.text().trim();
      console.log(`🤖 Gemini response: ${responseText}`);

      // Parse the JSON response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Gemini did not return valid JSON");
      }

      const metrics = JSON.parse(jsonMatch[0]);

      // Validate required fields
      if (typeof metrics.totalShots !== "number" || typeof metrics.shotsMade !== "number") {
        throw new Error("Invalid metrics structure from Gemini");
      }

      // Update the session document with AI results
      await db.doc(`sessions/${sessionId}`).update({
        analysisStatus: "completed",
        metrics: {
          totalShots: metrics.totalShots,
          shotsMade: metrics.shotsMade,
          shootingPercentage: metrics.shootingPercentage || 
            (metrics.totalShots > 0 ? Math.round((metrics.shotsMade / metrics.totalShots) * 1000) / 10 : 0),
          confidenceScore: metrics.confidenceScore || 0.5,
          trainingType: metrics.trainingType || "mixed",
          highlights: metrics.highlights || "",
        },
      });

      console.log(`✅ Session ${sessionId} analyzed successfully!`);
      return null;

    } catch (error) {
      console.error(`❌ Analysis failed for session ${sessionId}:`, error);

      // Mark as failed so the UI can show the error
      await db.doc(`sessions/${sessionId}`).update({
        analysisStatus: "failed",
        analysisError: error.message || "Analisi video fallita. Riprova.",
      });

      return null;
    }
  }
);
