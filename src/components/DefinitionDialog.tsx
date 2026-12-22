import { useEffect, useRef, useState } from 'react';

import type { Sense } from '../definitions';
import { loadDefinitions } from '../definitions';
import type { DictionarySpec } from '../game/dictionaries';
import { useMessages } from '../i18n';

interface DefinitionDialogProps {
  word: string;
  spec: DictionarySpec;
  onClose: () => void;
}

export function DefinitionDialog({
  word,
  spec,
  onClose,
}: DefinitionDialogProps) {
  const t = useMessages();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState<
    Sense[] | 'loading' | 'missing' | 'failed'
  >('loading');
  const fullEntry = spec.definitionUrl(word, t.locale);
  const source = spec.definitionUrl(word, 'en');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }
    let active = true;
    void loadDefinitions(spec.id).then(
      (pack) => {
        if (active) {
          setResult(Object.hasOwn(pack, word) ? pack[word] : 'missing');
        }
      },
      () => {
        if (active) {
          setResult('failed');
        }
      },
    );
    return () => {
      active = false;
    };
  }, [spec.id, word]);

  return (
    // Escape is handled by the native dialog. Only the area outside the
    // inner panel dismisses on click, so text remains easy to select.
    /* eslint-disable-next-line jsx-a11y/click-events-have-key-events,
       jsx-a11y/no-noninteractive-element-interactions */
    <dialog
      ref={dialogRef}
      aria-labelledby="definition-title"
      className="m-auto w-[min(26rem,92vw)] rounded-2xl border border-gray-200 bg-white text-gray-900 shadow-xl backdrop:bg-black/40 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[85dvh] flex-col">
        <header className="relative px-6 pt-5 pr-14 pb-4">
          <button
            type="button"
            className="absolute top-3 right-3 flex h-10 w-10 touch-manipulation items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 active:scale-95 dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label={t.closeButton}
            onClick={onClose}
          >
            <span aria-hidden="true">✕</span>
          </button>
          <p
            lang={spec.lang}
            className="flex items-center gap-2 text-xs font-bold tracking-widest text-teal-700 uppercase dark:text-teal-400"
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
            </svg>
            {spec.label}
          </p>
          <h2
            id="definition-title"
            lang={spec.lang}
            className="mt-1 text-2xl font-bold wrap-anywhere"
          >
            {word}
          </h2>
        </header>
        <div
          aria-live="polite"
          className="overflow-y-auto overscroll-contain px-6 pb-5"
        >
          {typeof result === 'string' ? (
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {result === 'loading'
                ? t.definitionLoading
                : result === 'missing'
                  ? t.definitionMissing
                  : t.definitionFailed}
            </p>
          ) : (
            <Senses senses={result} spec={spec} />
          )}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
          <a
            className="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
            href={fullEntry}
            target="_blank"
            rel="noreferrer"
          >
            {t.definitionLink} <span aria-hidden="true">↗</span>
          </a>
          {typeof result !== 'string' && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {source !== fullEntry && (
                <>
                  <a
                    href={source}
                    rel="noreferrer"
                    target="_blank"
                    className="hover:underline"
                  >
                    en.wiktionary
                  </a>{' '}
                  ·{' '}
                </>
              )}
              <a
                href="https://en.wiktionary.org/wiki/Wiktionary:Text_of_Creative_Commons_Attribution-ShareAlike_4.0_International_License"
                className="hover:underline"
                rel="noreferrer"
                target="_blank"
              >
                CC BY-SA 4.0
              </a>
            </span>
          )}
        </footer>
      </div>
    </dialog>
  );
}

function Senses({ senses, spec }: { senses: Sense[]; spec: DictionarySpec }) {
  const [firstPart, , firstLemma] = senses[0];
  const shared = senses.every(
    ([part, , lemma]) => part === firstPart && lemma === firstLemma,
  );

  function label(part: string, lemma?: string) {
    return (
      <p className="mb-1 text-sm text-gray-500 italic dark:text-gray-400">
        {part}
        {lemma && (
          <>
            {' '}
            ·{' '}
            <a
              className="underline decoration-dotted underline-offset-4"
              lang={spec.lang}
              href={spec.definitionUrl(lemma, 'en', true)}
              target="_blank"
              rel="noreferrer"
            >
              {lemma}
            </a>
          </>
        )}
      </p>
    );
  }

  return (
    <div lang="en" className="wrap-anywhere">
      {shared && label(firstPart, firstLemma)}
      <ol
        className={
          senses.length > 1
            ? 'list-decimal space-y-3 pl-6 marker:font-semibold marker:text-teal-700 dark:marker:text-teal-400'
            : ''
        }
      >
        {senses.map(([part, gloss, lemma]) => (
          <li key={gloss} className="leading-relaxed">
            {!shared && label(part, lemma)}
            {gloss}
          </li>
        ))}
      </ol>
    </div>
  );
}
