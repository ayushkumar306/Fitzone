import Razorpay from 'razorpay';
import ApiError from '../utils/ApiError.js';
import env from './env.js';

let cachedClient = null;
let testOverrideClient = null;

/**
 * Returns a configured Razorpay SDK instance or throws 503 if credentials are missing.
 */
export function getRazorpayClient() {
  if (testOverrideClient) {
    return testOverrideClient;
  }
  const { keyId, keySecret } = env.razorpay;
  if (!keyId || !keySecret) {
    throw new ApiError(
      503,
      'Razorpay payment gateway is not configured. Please add Test Mode keys to server/.env.',
    );
  }
  if (env.nodeEnv !== 'production' && keyId.startsWith('rzp_live_')) {
    throw new ApiError(
      400,
      'Live Razorpay keys are blocked in non-production mode. Use Test Mode keys (rzp_test_...).',
    );
  }
  if (!cachedClient) {
    cachedClient = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }
  return cachedClient;
}

export function setRazorpayClientForTest(mockClient) {
  testOverrideClient = mockClient;
}

export function isRazorpayConfigured() {
  return Boolean(env.razorpay.keyId && env.razorpay.keySecret);
}
