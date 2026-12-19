import { handleSendOtp, type ApiRequest, type ApiResponse } from "./_otp";

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleSendOtp(req, res);
}
