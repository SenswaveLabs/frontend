export interface ParsedUrlHostPort {
  url: string;
  port: number;
}

const schemeRegex = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;

export function parseUrlHostPort(inputValue: string): ParsedUrlHostPort | null {
  const trimmed = inputValue.trim();
  if (!trimmed) return null;

  const hasScheme = schemeRegex.test(trimmed);
  const urlToParse = hasScheme ? trimmed.replace(schemeRegex, 'dummy://') : `dummy://${trimmed}`;

  try {
    const parsed = new URL(urlToParse);
    if (parsed.port) {
      const portNum = Number.parseInt(parsed.port, 10);
      if (!Number.isNaN(portNum) && portNum >= 1 && portNum <= 65535) {
        const hostWithPort = parsed.hostname.includes(':')
          ? `[${parsed.hostname}]:${parsed.port}`
          : `${parsed.hostname}:${parsed.port}`;

        const hostWithoutPort = parsed.hostname.includes(':') ? `[${parsed.hostname}]` : parsed.hostname;

        const cleanUrl = trimmed.replace(hostWithPort, hostWithoutPort);
        return {
          url: cleanUrl,
          port: portNum,
        };
      }
    }
  } catch {}

  return null;
}
