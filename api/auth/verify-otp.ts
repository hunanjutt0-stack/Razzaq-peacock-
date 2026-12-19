import { handleVerifyOtp, type ApiRequest, type ApiResponse } from "./_otp";

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleVerifyOtp(req, res);
}
