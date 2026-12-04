import type { RefObject } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import NeonLogo from './NeonLogo';

const ORBITX_NEON_COLORS = [
    '#ffc9f4',
    '#ea6fe0',
    '#d351b6',
    '#a6f3fa',
    '#6fd6f7',
    '#5aaef0',
    '#2b4bb8',
    '#121646'
];

interface OrbitXNeonLogoProps {
    ambientCanvasRef?: RefObject<HTMLCanvasElement | null>;
    className?: string;
    scale?: number;
}

/** Shared OrbitX WebGL neon logo matching theme colors and drift motion. */
export default function OrbitXNeonLogo({
    ambientCanvasRef,
    className = '',
    scale = 1
}: OrbitXNeonLogoProps) {
    const { theme } = useTheme();

    return (
        <NeonLogo
            src="/favicon/Logo-White.png"
            colors={ORBITX_NEON_COLORS}
            baseColor={theme === 'light' ? '#000000' : '#F3EEE3'}
            heat={1}
            radius={2}
            softness={0}
            swell={0}
            idle="drift"
            speed={1}
            igniteOnClick={false}
            scale={scale}
            interactive
            intro
            ambientCanvasRef={ambientCanvasRef}
            className={className}
        />
    );
}
