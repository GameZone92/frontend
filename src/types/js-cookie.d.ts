declare module 'js-cookie' {
  export interface CookieAttributes {
    path?: string;
    sameSite?: 'strict' | 'lax' | 'none';
    secure?: boolean;
    expires?: number | Date;
    domain?: string;
  }

  export interface CookieStatic {
    get(name: string): string | undefined;
    set(name: string, value: string, attributes?: CookieAttributes): void;
    remove(name: string, attributes?: CookieAttributes): void;
  }

  const Cookies: CookieStatic;
  export default Cookies;
}
