import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

export interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
  fgColor?: string;
  bgColor?: string;
  level?: 'L' | 'M' | 'Q' | 'H';
  includeMargin?: boolean;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 200,
  className = '',
  fgColor = '#000000',
  bgColor = '#FFFFFF',
  level = 'M',
  includeMargin = true
}) => {
  return (
    <div className={`inline-flex items-center justify-center p-2 rounded-xl bg-white shadow-xs ${className}`}>
      <QRCodeSVG
        value={value}
        size={size}
        fgColor={fgColor}
        bgColor={bgColor}
        level={level}
        includeMargin={includeMargin}
      />
    </div>
  );
};
