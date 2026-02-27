import React from 'react';
import './Typography.css';

export type TypographyVariant =
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'p'
    | 'span'
    | 'lead'
    | 'large'
    | 'small'
    | 'muted';

interface TypographyProps {
    variant?: TypographyVariant;
    children: React.ReactNode;
    className?: string;
    as?: React.ElementType;
}

export const Typography: React.FC<TypographyProps> = ({
    variant = 'p',
    children,
    className = '',
    as,
}) => {
    const Component = as || (
        variant.startsWith('h') ? variant as React.ElementType :
            variant === 'small' ? 'small' :
                variant === 'span' ? 'span' : 'p'
    );

    const variantClass = `typo-${variant}`;

    return (
        <Component className={`${variantClass} ${className}`}>
            {children}
        </Component>
    );
};
