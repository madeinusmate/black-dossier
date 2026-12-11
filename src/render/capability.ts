export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface CapabilityReport {
  webgl2Supported: boolean;
  isMobileOrTouchOnly: boolean;
  isSupportedDesktopBrowser: boolean;
  browserName: string;
  rendererInfo: string;
  maxTextureSize: number;
  recommendedQuality: GraphicsQuality;
  warnings: string[];
  fatalReason: string | null;
}

export const detectCapabilities = (): CapabilityReport => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isEdge = /Edg\//.test(ua);
  const isChrome = /Chrome\//.test(ua) && !isEdge && !/OPR\//.test(ua);
  const isFirefox = /Firefox\//.test(ua);
  const isSafari = /Safari\//.test(ua) && !isChrome && !isEdge;
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua);

  const browserName = isEdge
    ? 'Microsoft Edge'
    : isChrome
      ? 'Google Chrome'
      : isFirefox
        ? 'Mozilla Firefox'
        : isSafari
          ? 'Safari'
          : 'Unknown Browser';

  const warnings: string[] = [];
  if (isMobile) {
    warnings.push('Mobile and tablet devices are unsupported. Desktop mouse & keyboard required.');
  }
  if (!isChrome && !isEdge) {
    warnings.push(
      `Detected ${browserName}. Initial release is verified for current stable desktop Chrome and Edge.`,
    );
  }

  let webgl2Supported = false;
  let rendererInfo = 'Unavailable';
  let maxTextureSize = 0;

  if (typeof document !== 'undefined') {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
      if (gl) {
        webgl2Supported = true;
        maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 2048;
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          rendererInfo = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
        } else {
          rendererInfo = String(gl.getParameter(gl.RENDERER));
        }
        // Release probe context
        const lose = gl.getExtension('WEBGL_lose_context');
        lose?.loseContext();
      }
    } catch {
      webgl2Supported = false;
    }
  }

  const isSoftwareRenderer = /SwiftShader|llvmpipe|Software/i.test(rendererInfo);
  const recommendedQuality: GraphicsQuality =
    !webgl2Supported || isSoftwareRenderer || maxTextureSize < 4096
      ? 'low'
      : maxTextureSize >= 8192
        ? 'high'
        : 'medium';

  const fatalReason = !webgl2Supported
    ? 'WebGL2 is required to run BLACK DOSSIER, but your browser or GPU driver does not expose a WebGL2 context. Please enable hardware acceleration or use current desktop Chrome or Edge.'
    : null;

  return {
    webgl2Supported,
    isMobileOrTouchOnly: isMobile,
    isSupportedDesktopBrowser: (isChrome || isEdge) && !isMobile,
    browserName,
    rendererInfo,
    maxTextureSize,
    recommendedQuality,
    warnings,
    fatalReason,
  };
};
