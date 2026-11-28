export interface Country {
  name: string;
  dial: string;
  code: string;
  minDigits: number;
  maxDigits: number;
}

export const COUNTRIES: Country[] = [
  { name: 'Argentina', dial: '+54', code: 'AR', minDigits: 10, maxDigits: 10 },
  { name: 'Australia', dial: '+61', code: 'AU', minDigits: 9, maxDigits: 9 },
  { name: 'Bangladesh', dial: '+880', code: 'BD', minDigits: 10, maxDigits: 10 },
  { name: 'Belgium', dial: '+32', code: 'BE', minDigits: 9, maxDigits: 9 },
  { name: 'Brazil', dial: '+55', code: 'BR', minDigits: 10, maxDigits: 11 },
  { name: 'Canada', dial: '+1', code: 'CA', minDigits: 10, maxDigits: 10 },
  { name: 'China', dial: '+86', code: 'CN', minDigits: 11, maxDigits: 11 },
  { name: 'Egypt', dial: '+20', code: 'EG', minDigits: 10, maxDigits: 10 },
  { name: 'France', dial: '+33', code: 'FR', minDigits: 9, maxDigits: 9 },
  { name: 'Germany', dial: '+49', code: 'DE', minDigits: 10, maxDigits: 11 },
  { name: 'Greece', dial: '+30', code: 'GR', minDigits: 10, maxDigits: 10 },
  { name: 'India', dial: '+91', code: 'IN', minDigits: 10, maxDigits: 10 },
  { name: 'Indonesia', dial: '+62', code: 'ID', minDigits: 9, maxDigits: 12 },
  { name: 'Ireland', dial: '+353', code: 'IE', minDigits: 9, maxDigits: 9 },
  { name: 'Italy', dial: '+39', code: 'IT', minDigits: 9, maxDigits: 10 },
  { name: 'Japan', dial: '+81', code: 'JP', minDigits: 10, maxDigits: 10 },
  { name: 'Malaysia', dial: '+60', code: 'MY', minDigits: 9, maxDigits: 10 },
  { name: 'Mexico', dial: '+52', code: 'MX', minDigits: 10, maxDigits: 10 },
  { name: 'Netherlands', dial: '+31', code: 'NL', minDigits: 9, maxDigits: 9 },
  { name: 'New Zealand', dial: '+64', code: 'NZ', minDigits: 8, maxDigits: 10 },
  { name: 'Nigeria', dial: '+234', code: 'NG', minDigits: 10, maxDigits: 10 },
  { name: 'Pakistan', dial: '+92', code: 'PK', minDigits: 10, maxDigits: 10 },
  { name: 'Philippines', dial: '+63', code: 'PH', minDigits: 10, maxDigits: 10 },
  { name: 'Poland', dial: '+48', code: 'PL', minDigits: 9, maxDigits: 9 },
  { name: 'Portugal', dial: '+351', code: 'PT', minDigits: 9, maxDigits: 9 },
  { name: 'Russia', dial: '+7', code: 'RU', minDigits: 10, maxDigits: 10 },
  { name: 'Saudi Arabia', dial: '+966', code: 'SA', minDigits: 9, maxDigits: 9 },
  { name: 'Singapore', dial: '+65', code: 'SG', minDigits: 8, maxDigits: 8 },
  { name: 'South Africa', dial: '+27', code: 'ZA', minDigits: 9, maxDigits: 9 },
  { name: 'South Korea', dial: '+82', code: 'KR', minDigits: 9, maxDigits: 10 },
  { name: 'Spain', dial: '+34', code: 'ES', minDigits: 9, maxDigits: 9 },
  { name: 'Sweden', dial: '+46', code: 'SE', minDigits: 9, maxDigits: 9 },
  { name: 'Switzerland', dial: '+41', code: 'CH', minDigits: 9, maxDigits: 9 },
  { name: 'Thailand', dial: '+66', code: 'TH', minDigits: 9, maxDigits: 9 },
  { name: 'Turkey', dial: '+90', code: 'TR', minDigits: 10, maxDigits: 10 },
  { name: 'UAE', dial: '+971', code: 'AE', minDigits: 9, maxDigits: 9 },
  { name: 'United Kingdom', dial: '+44', code: 'GB', minDigits: 10, maxDigits: 10 },
  { name: 'United States', dial: '+1', code: 'US', minDigits: 10, maxDigits: 10 },
  { name: 'Vietnam', dial: '+84', code: 'VN', minDigits: 9, maxDigits: 10 },
];

export const DEFAULT_COUNTRY_CODE = 'IN';

export function countryFor(code: string): Country {
  return (
    COUNTRIES.find((c) => c.code === code) ??
    COUNTRIES.find((c) => c.code === DEFAULT_COUNTRY_CODE) ??
    COUNTRIES[0]!
  );
}

export function dialFor(countryCode: string): string {
  return countryFor(countryCode).dial;
}

export function validatePhoneForCountry(
  local: string,
  country: Country,
): string | null {
  const trimmed = (local ?? '').trim();
  if (!trimmed) return null;
  if (!/^[\d\s()-]+$/.test(trimmed)) {
    return 'Phone number contains invalid characters.';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 0) return 'Enter at least some digits.';

  if (country.minDigits === country.maxDigits) {
    if (digits.length !== country.minDigits) {
      return `${country.name} phone numbers must be ${country.minDigits} digits.`;
    }
    return null;
  }
  if (digits.length < country.minDigits) {
    return `Phone number must be at least ${country.minDigits} digits for ${country.name}.`;
  }
  if (digits.length > country.maxDigits) {
    return `Phone number must be at most ${country.maxDigits} digits for ${country.name}.`;
  }
  return null;
}

export async function detectCountryCode(): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('https://ipapi.co/json/', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (
      data &&
      typeof data === 'object' &&
      'country_code' in data &&
      typeof (data as { country_code: unknown }).country_code === 'string'
    ) {
      return (data as { country_code: string }).country_code;
    }
    return null;
  } catch {
    return null;
  }
}
