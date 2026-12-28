import React from 'react';
import { Download } from 'lucide-react';

/**
 * Exports an SVG DOM element (via ref) as either .svg or rasterized .png.
 */
export function LogoExportButton({ targetRef, filename = 'logolens-logo', formats = ['svg', 'png'] }) {
  const triggerDownload = (href, ext) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = `${filename}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportSvg = () => {
    const el = targetRef?.current;
    if (!el) return;
    const svgNode = el.tagName?.toLowerCase() === 'svg' ? el : el.querySelector('svg');
    if (!svgNode) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgNode);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, 'svg');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportPng = () => {
    const el = targetRef?.current;
    if (!el) return;
    const svgNode = el.tagName?.toLowerCase() === 'svg' ? el : el.querySelector('svg');
    if (!svgNode) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgNode);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const img = new Image();
    img.onload = () => {
      const rect = svgNode.getBoundingClientRect();
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(400, Math.round(rect.width * scale));
      canvas.height = Math.max(300, Math.round(rect.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      triggerDownload(canvas.toDataURL('image/png'), 'png');
    };
    img.src = url;
  };

  return (
    <div className="logo-export-group">
      {formats.includes('svg') && (
        <button type="button" className="logo-mini-btn" onClick={handleExportSvg}>
          <Download size={13} />
          <span>SVG</span>
        </button>
      )}
      {formats.includes('png') && (
        <button type="button" className="logo-mini-btn" onClick={handleExportPng}>
          <Download size={13} />
          <span>PNG</span>
        </button>
      )}
    </div>
  );
}

export default LogoExportButton;
