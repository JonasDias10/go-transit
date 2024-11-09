import { AuthErrorCodes } from "firebase/auth";
import { FirestoreErrorCode } from "firebase/firestore";

const AUTH_ERROR_CODES: Record<string, string> = {
  [AuthErrorCodes.INVALID_EMAIL]: "E-mail inválido.",
  [AuthErrorCodes.INVALID_PASSWORD]: "A senha está incorreta.",
  [AuthErrorCodes.EMAIL_EXISTS]: "E-mail já está em uso.",
  [AuthErrorCodes.USER_DISABLED]: "Usuário desativado.",
  [AuthErrorCodes.USER_DELETED]: "E-mail ou senha incorretos.",
  [AuthErrorCodes.WEAK_PASSWORD]: "Senha fraca.",
  [AuthErrorCodes.TOO_MANY_ATTEMPTS_TRY_LATER]: "Muitas tentativas. Tente novamente mais tarde.",
  [AuthErrorCodes.TOKEN_EXPIRED]: "Credencial expirada.",
  [AuthErrorCodes.CREDENTIAL_ALREADY_IN_USE]: "Credencial já está em uso.",
  [AuthErrorCodes.OPERATION_NOT_ALLOWED]: "Operação não permitida.",
};

const FIRESTORE_ERROR_CODES: Record<FirestoreErrorCode, string> = {
  cancelled: "Operação cancelada.",
  unknown: "Erro desconhecido.",
  "invalid-argument": "Argumento inválido.",
  "deadline-exceeded": "Tempo limite excedido.",
  "not-found": "Nenhum registro encontrado.",
  "already-exists": "Registro já existe.",
  "permission-denied": "Permissão negada.",
  "resource-exhausted": "Capacidade de recurso excedida.",
  "failed-precondition": "Condição falhada.",
  aborted: "Operação abortada.",
  "out-of-range": "Intervalo de dados inválido.",
  unimplemented: "Operação não implementada.",
  internal: "Erro interno.",
  unavailable: "Serviço indisponível.",
  "data-loss": "Perda de dados.",
  unauthenticated: "Credencial inválida.",
};

export const getFirestoreErrorMessage = (errorCode: FirestoreErrorCode): string => {
  return FIRESTORE_ERROR_CODES[errorCode] || "Erro desconhecido, tente novamente mais tarde.";
};

export const getAuthErrorMessage = (errorCode: string): string => {
  return AUTH_ERROR_CODES[errorCode] || "Erro de autenticação desconhecido, tente novamente mais tarde.";
};
