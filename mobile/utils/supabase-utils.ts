import { Nullable } from "@/types/app"

type UrlResponse = {
  access_token: Nullable<string>
  refresh_token: Nullable<string>
  type: Nullable<string>
  error: Nullable<string>
}

export const parseUrlFragment = (url: string): UrlResponse => {
  const hashIndex = url.indexOf("#")

  if (hashIndex === -1) {
    return {
      access_token: null,
      refresh_token: null,
      type: null,
      error: "No URL fragment found",
    }
  }

  const hash = url.substring(hashIndex + 1)

  const params = new URLSearchParams(hash)
  const access_token = params.get("access_token")
  const refresh_token = params.get("refresh_token")
  const type = params.get("type")
  const error = params.get("error")

  return { access_token, refresh_token, type, error }
}

const authMessages: Record<string, string> = {
  anonymous_provider_disabled: "Login anônimo está desativado.",
  bad_json: "Formato da requisição inválido.",
  bad_jwt: "Token de autenticação inválido.",
  bad_oauth_callback: "Falha no login social. Tente novamente.",
  bad_oauth_state: "Estado OAuth inválido. Tente novamente.",
  captcha_failed: "Falha na verificação do CAPTCHA.",
  conflict: "Muitas requisições simultâneas. Tente novamente.",
  email_address_invalid: "Email inválido.",
  email_address_not_authorized: "Este email não está autorizado a receber mensagens.",
  email_conflict_identity_not_deletable: "Este email já está vinculado a outra conta.",
  email_exists: "Este email já está cadastrado.",
  email_not_confirmed: "Confirme seu email antes de entrar.",
  email_provider_disabled: "Cadastro por email está desativado.",
  flow_state_expired: "Sessão expirada. Faça login novamente.",
  flow_state_not_found: "Sessão não encontrada. Tente novamente.",
  identity_already_exists: "Esta identidade já está vinculada a uma conta.",
  identity_not_found: "Identidade não encontrada.",
  insufficient_aal: "Autenticação em dois fatores é necessária.",
  invalid_credentials: "Email ou senha inválidos.",
  invite_not_found: "Convite inválido ou expirado.",
  manual_linking_disabled: "Vinculação manual de contas está desativada.",
  mfa_challenge_expired: "Desafio MFA expirado. Tente novamente.",
  mfa_factor_name_conflict: "Já existe um fator MFA com este nome.",
  mfa_factor_not_found: "Fator MFA não encontrado.",
  mfa_verification_failed: "Código MFA inválido.",
  mfa_verification_rejected: "Verificação MFA rejeitada.",
  mfa_verified_factor_exists: "Já existe um fator MFA verificado.",
  no_authorization: "Autorização necessária.",
  not_admin: "Você não tem permissão para esta ação.",
  oauth_provider_not_supported: "Provedor de login não suportado.",
  otp_disabled: "Login por código temporário está desativado.",
  otp_expired: "Código expirado. Tente novamente.",
  over_email_send_rate_limit: "Muitos emails enviados. Aguarde um pouco.",
  over_request_rate_limit: "Muitas requisições. Tente novamente mais tarde.",
  over_sms_send_rate_limit: "Muitos SMS enviados. Aguarde.",
  phone_exists: "Este número de telefone já está cadastrado.",
  phone_not_confirmed: "Confirme seu número de telefone.",
  phone_provider_disabled: "Cadastro por telefone está desativado.",
  provider_disabled: "Este provedor está desativado.",
  provider_email_needs_verification: "Verifique seu email para continuar.",
  reauthentication_needed: "Faça login novamente para continuar.",
  reauthentication_not_valid: "Código de reautenticação inválido.",
  refresh_token_already_used: "Sessão expirada. Faça login novamente.",
  refresh_token_not_found: "Sessão não encontrada.",
  request_timeout: "A requisição demorou muito. Tente novamente.",
  same_password: "A nova senha deve ser diferente da atual.",
  session_expired: "Sessão expirada.",
  session_not_found: "Sessão não encontrada.",
  signup_disabled: "Cadastro de novas contas está desativado.",
  single_identity_not_deletable: "É necessário manter ao menos um método de login.",
  sms_send_failed: "Falha ao enviar SMS.",
  too_many_enrolled_mfa_factors: "Muitos fatores MFA cadastrados.",
  unexpected_failure: "Algo deu errado. Tente novamente.",
  user_already_exists: "Usuário já existe.",
  user_banned: "Esta conta foi banida.",
  user_not_found: "Usuário não encontrado.",
  user_sso_managed: "Esta conta é gerenciada por SSO.",
  validation_failed: "Dados inválidos.",
  weak_password: "A senha não atende aos requisitos de segurança.",
  default: "Erro inesperado.",
}

type AuthErrorWithCode = Error & {
  code?: string
  error_code?: string
}

export function getAuthErrorMessageKey(error: Error): string {
  const err = error as AuthErrorWithCode
  const code = err?.code ?? err?.error_code ?? "default"

  return authMessages[code] || authMessages["default"]
}
