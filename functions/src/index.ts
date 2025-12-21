import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// Initialize Firebase Admin SDK
admin.initializeApp();

const db = admin.firestore();

// Maximum allowed score (configurable)
const MAX_SCORE = 999999;

/**
 * submitScore - HTTP endpoint to submit a validated score
 * 
 * Authentication: Requires Firebase ID token in Authorization header
 * Request body: { "score": number }
 * 
 * Validation:
 * - User must be authenticated
 * - Score must be a positive integer
 * - Score must not exceed MAX_SCORE
 * 
 * Firestore writes:
 * - /users/{uid} - user profile with latest score
 * - /leaderboard/{uid} - leaderboard entry
 */
export const submitScore = functions.https.onRequest(async (request, response) => {
  // Set CORS headers for Unity client compatibility
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Access-Control-Allow-Methods", "POST");
  response.set("Access-Control-Allow-Headers", "Authorization, Content-Type");

  // Handle CORS preflight
  if (request.method === "OPTIONS") {
    response.status(204).send("");
    return;
  }

  // Only allow POST requests
  if (request.method !== "POST") {
    response.status(405).json({
      error: "Method not allowed",
      message: "Only POST requests are accepted"
    });
    return;
  }

  try {
    // Extract and validate Authorization header
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      response.status(401).json({
        error: "Unauthorized",
        message: "Missing or invalid Authorization header"
      });
      return;
    }

    const idToken = authHeader.split("Bearer ")[1];

    // Verify Firebase ID token
    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(idToken);
    } catch (error) {
      functions.logger.warn("Token verification failed", error);
      response.status(401).json({
        error: "Unauthorized",
        message: "Invalid or expired token"
      });
      return;
    }

    const uid = decodedToken.uid;

    // Validate request body
    const { score } = request.body;

    if (typeof score !== "number") {
      response.status(400).json({
        error: "Bad Request",
        message: "Score must be a number"
      });
      return;
    }

    if (!Number.isInteger(score)) {
      response.status(400).json({
        error: "Bad Request",
        message: "Score must be an integer"
      });
      return;
    }

    if (score < 0) {
      response.status(400).json({
        error: "Bad Request",
        message: "Score must be a positive integer"
      });
      return;
    }

    if (score > MAX_SCORE) {
      response.status(400).json({
        error: "Bad Request",
        message: `Score must not exceed ${MAX_SCORE}`
      });
      return;
    }

    // Write to Firestore
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // Update user document
    await db.collection("users").doc(uid).set({
      latestScore: score,
      lastUpdated: timestamp,
    }, { merge: true });

    // Update leaderboard entry
    await db.collection("leaderboard").doc(uid).set({
      score: score,
      timestamp: timestamp,
      uid: uid,
    });

    functions.logger.info(`Score submitted for user ${uid}: ${score}`);

    // Return success response
    response.status(200).json({
      success: true,
      message: "Score submitted successfully",
      score: score,
    });
  } catch (error) {
    functions.logger.error("Error in submitScore", error);
    response.status(500).json({
      error: "Internal Server Error",
      message: "An error occurred while processing your request"
    });
  }
});
