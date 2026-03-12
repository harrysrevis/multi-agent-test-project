export class ValidationError extends Error {
  public readonly code = "VALIDATION_ERROR";

  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class ToolNotAllowedError extends Error {
  public readonly code = "TOOL_NOT_ALLOWED";

  constructor(toolName: string, agentName: string) {
    super(`Tool "${toolName}" is not allowed for agent "${agentName}".`);
    this.name = "ToolNotAllowedError";
  }
}

export class ProviderError extends Error {
  public readonly code = "PROVIDER_ERROR";

  constructor(message: string) {
    super(message);
    this.name = "ProviderError";
  }
}

export class AuthenticationError extends Error {
  public readonly code = "AUTHENTICATION_ERROR";

  constructor(message = "Unauthorized") {
    super(message);
    this.name = "AuthenticationError";
  }
}