const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const axios = require("axios");

dotenv.config({ path: "./.env" });

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY not found in environment variables");
  process.exit(1);
}

app.get("/", (req, res) => {
  res.send("BFHL API is running");
});

app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: "priyanshi1400.be23@chitkarauniversity.edu.in"
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    if (!body || typeof body !== "object") {
      return res.status(400).json({
        is_success: false,
        official_email: "priyanshi1400.be23@chitkarauniversity.edu.in",
        error: "Invalid request body"
      });
    }

    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: "priyanshi1400.be23@chitkarauniversity.edu.in",
        error: "Exactly one key is required"
      });
    }

    const key = keys[0];
    const value = body[key];

    let result;

    switch (key) {
      case "fibonacci":
        result = generateFibonacci(value);
        break;

      case "prime":
        result = filterPrimeValues(value);
        break;

      case "lcm":
        result = calculateLCM(value);
        break;

      case "hcf":
        result = calculateHCF(value);
        break;

      case "AI":
        result = await callAI(value);
        break;

      default:
        return res.status(400).json({
          is_success: false,
          official_email: "priyanshi1400.be23@chitkarauniversity.edu.in",
          error: "Invalid key"
        });
    }

    return res.status(200).json({
      is_success: true,
      official_email: "priyanshi1400.be23@chitkarauniversity.edu.in",
      data: result
    });

  } catch (err) {

    // Validation errors
    if (err.message.includes("Invalid")) {
      return res.status(400).json({
        is_success: false,
        official_email: "priyanshi1400.be23@chitkarauniversity.edu.in",
        error: err.message
      });
    }

    console.error("Server Error:", err.response?.data || err.message);

    return res.status(500).json({
      is_success: false,
      official_email: "priyanshi1400.be23@chitkarauniversity.edu.in",
      error: "Internal server error"
    });
  }
});

/* ----------------- Utility Functions ----------------- */

function generateFibonacci(n) {
  if (typeof n !== "number" || n < 0) {
    throw new Error("Invalid fibonacci input");
  }

  if (n === 0) return [];
  if (n === 1) return [0];

  let fib = [0, 1];
  for (let i = 2; i < n; i++) {
    fib[i] = fib[i - 1] + fib[i - 2];
  }

  return fib;
}

function isPrime(num) {
  if (typeof num !== "number" || num <= 1) return false;

  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }

  return true;
}

function filterPrimeValues(arr) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("Invalid prime input");
  }

  return arr.filter(isPrime);
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function calculateHCF(arr) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("Invalid HCF input");
  }

  return arr.reduce((acc, val) => gcd(acc, val));
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

function calculateLCM(arr) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("Invalid LCM input");
  }

  return arr.reduce((acc, val) => lcm(acc, val));
}

async function callAI(question) {
  if (typeof question !== "string" || question.trim() === "") {
    throw new Error("Invalid AI input");
  }

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [
        {
          parts: [
            {
              text: question + " Answer in one word only."
            }
          ]
        }
      ]
    }
  );

  const text = response.data.candidates[0].content.parts[0].text;

  return text.trim().split(" ")[0];
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
