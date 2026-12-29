import { Fragment } from 'react'

/**
 * A post's text, shown safely: paragraphs, bulleted lists, `code`, ``` fenced code ```, and https links.
 * Nothing is ever inserted as HTML.
 */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`\n]+`|https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/)
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code key={index} className="bg-charcoal/[0.07] px-1 font-mono text-[0.875em]">
              {part.slice(1, -1)}
            </code>
          )
        }
        if (/^https?:\/\//.test(part)) {
          return (
            <a key={index} href={part} target="_blank" rel="noopener noreferrer nofollow ugc" className="break-all underline underline-offset-2 hover:opacity-70">
              {part.replace(/^https?:\/\//, '')}
            </a>
          )
        }
        return <Fragment key={index}>{part}</Fragment>
      })}
    </>
  )
}

export function Body({ text }: { text: string }) {
  const pieces = text.split(/```[\w-]*\n?/)
  return (
    <div className="space-y-4 break-words leading-relaxed">
      {pieces.map((piece, index) =>
        index % 2 === 1 ? (
          <pre key={index} className="overflow-x-auto bg-code p-4 font-mono text-[0.8125rem] leading-relaxed text-code-fg">
            {piece.replace(/\n$/, '')}
          </pre>
        ) : (
          piece
            .split(/\n{2,}/)
            .filter((block) => block.trim())
            .map((block, blockIndex) => {
              const lines = block.split('\n').filter(Boolean)
              const listed = lines.every((line) => /^\s*[-*]\s/.test(line))
              return listed ? (
                <ul key={`${index}-${blockIndex}`} className="list-disc space-y-1 pl-5">
                  {lines.map((line, lineIndex) => (
                    <li key={lineIndex}>
                      <Inline text={line.replace(/^\s*[-*]\s/, '')} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p key={`${index}-${blockIndex}`} className="whitespace-pre-line">
                  <Inline text={block} />
                </p>
              )
            })
        ),
      )}
    </div>
  )
}
