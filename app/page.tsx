'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// 计算字数（中文按字符计，英文按单词计）
const countWords = (text: string): number => {
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
  return chineseChars + englishWords;
};

// 基础字号 20px，范围 16-28
const MIN_FONT_SIZE = 16;
const MAX_FONT_SIZE = 28;
const DEFAULT_FONT_SIZE = 20;

export default function Home() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [content, setContent] = useState('');
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE);
  const [isBold, setIsBold] = useState(false);
  const [shortcutHint, setShortcutHint] = useState<string | null>(null);
  const hintTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 显示快捷键提示
  const showHint = useCallback((hint: string) => {
    setShortcutHint(hint);
    if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
    hintTimeoutRef.current = setTimeout(() => setShortcutHint(null), 1500);
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    adjustHeight();
  };

  const adjustHeight = () => {
    if (textareaRef.current) {
      const scrollY = window.scrollY;
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
      window.scrollTo(0, scrollY);
    }
  };

  // 处理快捷键
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const cmdKey = isMac ? e.metaKey : e.ctrlKey;

    // ⌘B 加粗切换
    if (cmdKey && !e.shiftKey && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      setIsBold(prev => {
        showHint(!prev ? '已加粗' : '已取消加粗');
        return !prev;
      });
      return;
    }

    // ⌘⌥+ / ⌘⌥= 字体增大
    if (cmdKey && e.altKey && (e.key === '=' || e.key === '+')) {
      e.preventDefault();
      setFontSize(prev => {
        const next = Math.min(MAX_FONT_SIZE, prev + 2);
        if (next !== prev) showHint('字体增大');
        return next;
      });
      return;
    }

    // ⌘⌥- 字体减小
    if (cmdKey && e.altKey && e.key === '-') {
      e.preventDefault();
      setFontSize(prev => {
        const next = Math.max(MIN_FONT_SIZE, prev - 2);
        if (next !== prev) showHint('字体减小');
        return next;
      });
      return;
    }
  }, [showHint]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      adjustHeight();
    }
  }, []);

  const wordCount = countWords(content);

  return (
    <div className="min-h-screen w-full flex flex-col">
      {/* Electron 窗口拖拽区域 */}
      <div className="drag-region" />
      
      <main className="min-h-screen w-full flex flex-col items-center py-24 px-6 sm:px-8">
        <div className="w-full max-w-3xl">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Start writing..."
            className="w-full bg-transparent leading-relaxed outline-none resize-none overflow-hidden placeholder:text-gray-300 text-foreground font-serif"
            style={{ 
              minHeight: '70vh',
              fontSize: `${fontSize}px`,
              fontWeight: isBold ? 600 : 400
            }}
            spellCheck={false}
          />
        </div>
      </main>

      {/* 快捷键提示 */}
      <div className={`shortcut-hint ${shortcutHint ? 'visible' : ''}`}>
        {shortcutHint}
      </div>

      {/* 右下角字数统计 */}
      <div className="word-count">{wordCount} 字</div>
    </div>
  );
}
