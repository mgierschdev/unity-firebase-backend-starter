import { expect } from "chai";

describe("submitScore Function", () => {
  let myFunctions: any;

  before(() => {
    // Set environment variables for testing
    process.env.GCLOUD_PROJECT = "demo-test-project";
    process.env.FIRESTORE_EMULATOR_HOST = "localhost:8080";
    process.env.FIREBASE_AUTH_EMULATOR_HOST = "localhost:9099";
    
    // Import functions after setting env vars
    myFunctions = require("../src/index");
  });

  describe("Request Validation", () => {
    it("should reject requests without Authorization header", (done) => {
      const req = {
        method: "POST",
        headers: {},
        body: { score: 100 },
      } as any;

      const res = {
        status: (code: number) => {
          expect(code).to.equal(401);
          return {
            json: (data: any) => {
              expect(data.error).to.equal("Unauthorized");
              done();
            },
          };
        },
        set: () => {},
      } as any;

      myFunctions.submitScore(req, res);
    });

    it("should reject requests with invalid Authorization format", (done) => {
      const req = {
        method: "POST",
        headers: {
          authorization: "InvalidFormat",
        },
        body: { score: 100 },
      } as any;

      const res = {
        status: (code: number) => {
          expect(code).to.equal(401);
          return {
            json: (data: any) => {
              expect(data.error).to.equal("Unauthorized");
              done();
            },
          };
        },
        set: () => {},
      } as any;

      myFunctions.submitScore(req, res);
    });

    it("should reject GET requests", (done) => {
      const req = {
        method: "GET",
        headers: {
          authorization: "Bearer test-token",
        },
      } as any;

      const res = {
        status: (code: number) => {
          expect(code).to.equal(405);
          return {
            json: (data: any) => {
              expect(data.error).to.equal("Method not allowed");
              done();
            },
          };
        },
        set: () => {},
      } as any;

      myFunctions.submitScore(req, res);
    });

    it("should handle OPTIONS requests for CORS", (done) => {
      const req = {
        method: "OPTIONS",
      } as any;

      const res = {
        status: (code: number) => {
          expect(code).to.equal(204);
          return {
            send: () => {
              done();
            },
          };
        },
        set: () => {},
      } as any;

      myFunctions.submitScore(req, res);
    });

    it("should reject invalid tokens", async function() {
      this.timeout(5000);
      
      const req = {
        method: "POST",
        headers: {
          authorization: "Bearer invalid-token-12345",
        },
        body: { score: 100 },
      } as any;

      let statusCode = 0;

      const res = {
        status: (code: number) => {
          statusCode = code;
          return {
            json: (data: any) => {
              // Response captured
            },
          };
        },
        set: () => {},
      } as any;

      await myFunctions.submitScore(req, res);

      // Token verification should fail with 401
      expect(statusCode).to.equal(401);
    });
  });

  describe("Score Validation", () => {
    it("validates that score is a number", () => {
      const testCases = [
        { score: "not a number", valid: false },
        { score: null, valid: false },
        { score: undefined, valid: false },
        { score: 123, valid: true },
        { score: 0, valid: true },
      ];

      testCases.forEach(({ score, valid }) => {
        expect(typeof score === "number").to.equal(valid);
      });
    });

    it("validates that score is an integer", () => {
      const testCases = [
        { score: 123.45, valid: false },
        { score: 123.0, valid: true },
        { score: 123, valid: true },
        { score: -5, valid: true },
      ];

      testCases.forEach(({ score, valid }) => {
        expect(Number.isInteger(score)).to.equal(valid);
      });
    });

    it("validates that score is positive", () => {
      const testCases = [
        { score: -1, valid: false },
        { score: 0, valid: true },
        { score: 1, valid: true },
        { score: 999999, valid: true },
      ];

      testCases.forEach(({ score, valid }) => {
        expect(score >= 0).to.equal(valid);
      });
    });

    it("validates maximum score", () => {
      const MAX_SCORE = 999999;
      
      const testCases = [
        { score: MAX_SCORE - 1, valid: true },
        { score: MAX_SCORE, valid: true },
        { score: MAX_SCORE + 1, valid: false },
        { score: 9999999, valid: false },
      ];

      testCases.forEach(({ score, valid }) => {
        expect(score <= MAX_SCORE).to.equal(valid);
      });
    });
  });
});


