type Scale = { DEFAULT: string; soft: string; dark: string };
declare const palette: {
  primary: Scale & { faint: string };
  canvas: string;
  surface: string;
  muted: string;
  line: string;
  ink: { DEFAULT: string; soft: string; faint: string };
  danger: Scale;
  warning: Scale;
  info: Scale;
  accent: Scale;
};
export default palette;
