import { loginService, logoutService } from '@/services/auth.service';

export async function loginController(email: string, password: string, headers: Headers) {
  return loginService(email, password, headers);
}

export async function logoutController(headers: Headers) {
  return logoutService(headers);
}
