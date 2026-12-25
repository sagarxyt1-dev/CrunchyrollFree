import { createClient } from "@/lib/supabaseClient";

// Rate limiting configuration
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX = 10; // 10 requests per minute

// In-memory rate limit store (use Redis in production for persistence)
const rateLimitStore = new Map();

export const checkRateLimit = (ip: string): { allowed: boolean; remaining: number } => {
  const now = Date.now();
  const lastRequest = rateLimitStore.get(ip) || { count: 0, last: now };

  // Reset counter if window has passed
  if (now - lastRequest.last > RATE_LIMIT_WINDOW) {
    rateLimitStore.set(ip, { count: 1, last: now });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }

  // Increment counter
  lastRequest.count += 1;
  rateLimitStore.set(ip, lastRequest);

  if (lastRequest.count > RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining: RATE_LIMIT_MAX - lastRequest.count };
};

// IP extraction from request (for API routes)
export const getClientIP = (req: Request): string => {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded && forwarded.split(',').length > 0) {
    return forwarded.split(',')[0].trim();
  }
  const realIP = req.headers.get('x-real-ip');
  if (realIP) return realIP;
  return req.ip || 'unknown';
};

// Rate limit middleware for API routes
export const withRateLimit = (handler: (req: Request) => Promise<Response>) => {
  return async (req: Request) => {
    const ip = getClientIP(req);
    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded. Please try again later.',
          retryAfter: Math.ceil(RATE_LIMIT_WINDOW / 1000) 
        }),
        { 
          status: 429,
          headers: { 
            'Content-Type': 'application/json',
            'Retry-After': String(Math.ceil(RATE_LIMIT_WINDOW / 1000))
          }
        }
      );
    }

    return handler(req);
  };
};

// Generate voucher with rate limiting applied
export const generateVoucher = async (
  ip: string,
  mode?: 'reusable' | 'single_use'
): Promise<{
  success: boolean;
  code?: string;
  mode: 'reusable' | 'single_use';
  stock_count: number;
  message?: string;
}> => {
  // Check rate limit
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return {
      success: false,
      mode: mode || 'single_use',
      stock_count: 0,
      message: 'Too many requests. Please try again later.',
    };
  }

  const supabase = createClient({
    req: {} as any,
    res: {} as any,
  }).supabase;

  try {
    // Determine mode if not specified
    const targetMode = mode || 'single_use';

    // Check available stock
    let stockCount = 0;
    let assignedCode: string | null = null;

    if (targetMode === 'reusable') {
      // For reusable mode, just get a random code
      const { data, error } = await supabase
        .from('stock_items')
        .select('code')
        .eq('type', 'reusable')
        .eq('is_active', true)
        .order('random')
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        assignedCode = data[0].code;
        const { count } = await supabase
          .from('stock_items')
          .select('', { count: 'exact' })
          .eq('type', 'reusable')
          .eq('is_active', true);
        stockCount = count || 0;
      } else {
        return {
          success: false,
          mode: 'reusable',
          stock_count: 0,
          message: 'No reusable codes available at the moment.',
        };
      }
    } else {
      // For single-use mode, atomically assign a voucher using the database function
      const { data: assignment, error: assignError } = await supabase
        .rpc('assign_single_use_voucher');

      if (assignError) throw assignError;

      // Get the code that was assigned by checking the assignment
      const { data: assignmentDetails, error: detailsError } = await supabase
        .from('voucher_assignments')
        .select('stock_item_id')
        .eq('id', assignment)
        .single();

      if (detailsError) throw detailsError;

      const { data: stockItem, error: stockError } = await supabase
        .from('stock_items')
        .select('code')
        .eq('id', assignmentDetails.stock_item_id)
        .single();

      if (stockError) throw stockError;

      assignedCode = stockItem.code;
      
      // Count remaining single-use stock
      const { count, error: countError } = await supabase
        .from('stock_items')
        .select('', { count: 'exact', head: true })
        .eq('type', 'single_use')
        .eq('is_active', true);

      if (countError) throw countError;
      stockCount = count || 0;
    }

    return {
      success: true,
      code: assignedCode,
      mode: targetMode,
      stock_count: stockCount,
      message: 'Your code has been generated successfully!',
    };

  } catch (error: any) {
    console.error('Generate voucher error:', error);
    return {
      success: false,
      mode: mode || 'single_use',
      stock_count: 0,
      message: error.message || 'An error occurred while generating your code.',
    };
  }
};