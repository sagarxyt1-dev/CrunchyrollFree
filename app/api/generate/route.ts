import { NextRequest } from "next/server";
import { generateVoucher } from "@/services/voucherService";
import { checkRateLimit } from "@/lib/rateLimit";

// In-memory rate limit store (use Redis in production)
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW = 60000;
const RATE_LIMIT_MAX = 10;

export const generateHandler = async (req: NextRequest) => {
  try {
    const ip = req.ip || 'unknown';
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get('mode') as 'reusable' | 'single_use' | undefined;

    // Check rate limit
    const rateLimit = checkRateLimit(ip);
    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded. Please try again later.',
          remaining: rateLimit.remaining 
        }),
        { 
          status: 429,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Generate the voucher
    const result = await generateVoucher(ip, mode);

    return new Response(
      JSON.stringify(result),
      { 
        status: result.success ? 200 : 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );

  } catch (error: any) {
    console.error('Generate API error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
};

// Configure the route to only accept POST
export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
};