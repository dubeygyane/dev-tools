import React, { useState } from 'react';
import { Clipboard, Check } from 'react-bootstrap-icons';
import styles from './CodeShowcase.module.css';

interface CodeShowcaseProps {
    code: string;
    language?: string;
    className?: string;
}

export const CodeShowcase: React.FC<CodeShowcaseProps> = ({
    code,
    language = 'css',
    className = ''
}) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    return (
        <div className={`${styles.container} ${className}`}>
            <div className={styles.header}>
                <span className={styles.language}>{language}</span>
                <button
                    className={`${styles.copyButton} ${copied ? styles.copied : ''}`}
                    onClick={handleCopy}
                    aria-label="Copy to clipboard"
                >
                    {copied ? (
                        <>
                            <Check size={14} className="mr-1" />
                            <span>Copied!</span>
                        </>
                    ) : (
                        <>
                            <Clipboard size={14} className="mr-1" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>
            <div className={styles.codeWrapper}>
                <pre className={styles.pre}>
                    <code className={styles.code}>{code}</code>
                </pre>
            </div>
        </div>
    );
};
