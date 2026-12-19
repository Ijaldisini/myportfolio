import { loginService, logoutService } from '@/services/auth.service';

export async function loginController(email: string, password: string) {
  return loginService(email, password);
}

export async function logoutController() {
  return logoutService();
}
