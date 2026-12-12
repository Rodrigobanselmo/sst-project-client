export interface ReadVisualIdentityParams {
  companyId: string;
}

export interface IVisualIdentityModel {
  companyId: string;
  companyName: string;
  primaryColor: string | null;
  lowContrastColor?: string | null;
  shortName: string | null;
  logoUrl: string | null;
  customLogoUrl: string | null;
  logoLightUrl: string | null;
  logoDarkUrl: string | null;
  sidebarBackgroundColor: string | null;
  applicationBackgroundColor: string | null;
  visualIdentityEnabled: boolean;
  interfaceTheme: 'light' | 'dark';
}
